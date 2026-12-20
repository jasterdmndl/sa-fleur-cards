import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/modules/auth/session";
import { getCardRepository } from "@/modules/cards/compose";
import { generateCardSlug } from "@/modules/cards/domain/slug";
import { DEFAULT_BOUQUET_PRESET_ID } from "@/config/brand";
import {
  createCardSchema,
  MAX_PHOTOS,
  validatePhotoFile,
} from "@/modules/cards/domain/validation";
import { logServerError } from "@/lib/logger";

export const runtime = "nodejs";

function parseJsonStringArray(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => (typeof item === "string" ? item : ""));
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const repo = getCardRepository();
    const cards = await repo.list();
    return NextResponse.json({ cards });
  } catch (error) {
    logServerError("GET /api/admin/cards", error);
    return NextResponse.json({ error: "Failed to load cards." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const contentType = request.headers.get("content-type") ?? "";
    let rawFields: Record<string, unknown>;
    const photoFiles: File[] = [];
    let bouquetPhotoFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      rawFields = {
        recipientName: formData.get("recipientName"),
        senderName: formData.get("senderName"),
        message: formData.get("message"),
        theme: formData.get("theme") || "cream",
        occasionTitle: formData.get("occasionTitle") ?? "",
        specialDate: formData.get("specialDate") ?? "",
        bouquetPreset: formData.get("bouquetPreset") || DEFAULT_BOUQUET_PRESET_ID,
        spotifyUrl: formData.get("spotifyUrl") ?? "",
        photoCaptions: parseJsonStringArray(formData.get("photoCaptions")),
      };
      for (const entry of formData.getAll("photos")) {
        if (entry instanceof File && entry.size > 0) {
          photoFiles.push(entry);
        }
      }
      const singlePhoto = formData.get("photo");
      if (singlePhoto instanceof File && singlePhoto.size > 0) {
        photoFiles.push(singlePhoto);
      }
      const maybeBouquetPhoto = formData.get("bouquetPhoto");
      if (maybeBouquetPhoto instanceof File && maybeBouquetPhoto.size > 0) {
        bouquetPhotoFile = maybeBouquetPhoto;
      }
    } else {
      const json = await request.json().catch(() => null);
      if (!json || typeof json !== "object") {
        return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
      }
      rawFields = json as Record<string, unknown>;
    }

    if (photoFiles.length > MAX_PHOTOS) {
      return NextResponse.json(
        { error: `You can upload up to ${MAX_PHOTOS} polaroid photos per card.` },
        { status: 400 }
      );
    }

    const parsed = createCardSchema.safeParse(rawFields);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message ?? "Please check the form fields." },
        { status: 400 }
      );
    }

    // Validate every uploaded file before storing any to avoid orphaned files.
    let bouquetExt: string | null = null;
    if (bouquetPhotoFile) {
      const validation = validatePhotoFile(bouquetPhotoFile);
      if (!validation.ok) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      bouquetExt = validation.ext;
    }

    const photoExts: string[] = [];
    for (const file of photoFiles) {
      const validation = validatePhotoFile(file);
      if (!validation.ok) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      photoExts.push(validation.ext);
    }

    const repo = getCardRepository();
    let bouquetPhotoRef: string | null = null;
    if (bouquetPhotoFile && bouquetExt) {
      const bytes = new Uint8Array(await bouquetPhotoFile.arrayBuffer());
      const saved = await repo.savePhoto(bytes, bouquetPhotoFile.type, bouquetExt);
      bouquetPhotoRef = saved.ref;
    }

    const photoRefs: string[] = [];
    for (let i = 0; i < photoFiles.length; i += 1) {
      const file = photoFiles[i];
      const bytes = new Uint8Array(await file.arrayBuffer());
      const saved = await repo.savePhoto(bytes, file.type, photoExts[i]);
      photoRefs.push(saved.ref);
    }

    const slug = generateCardSlug();
    const card = await repo.create({
      slug,
      recipientName: parsed.data.recipientName,
      senderName: parsed.data.senderName,
      message: parsed.data.message,
      theme: parsed.data.theme,
      occasionTitle: parsed.data.occasionTitle,
      specialDate: parsed.data.specialDate,
      bouquetPreset: bouquetPhotoRef ? "custom" : parsed.data.bouquetPreset,
      bouquetPhotoRef,
      spotifyUrl: parsed.data.spotifyUrl,
      photoRefs,
      photoCaptions: parsed.data.photoCaptions.slice(0, photoRefs.length),
    });

    return NextResponse.json({ card }, { status: 201 });
  } catch (error) {
    logServerError("POST /api/admin/cards", error);
    return NextResponse.json(
      { error: "Unable to create card. Please try again." },
      { status: 500 }
    );
  }
}
