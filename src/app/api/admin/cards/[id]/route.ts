import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/modules/auth/session";
import { getCardRepository } from "@/modules/cards/compose";
import {
  MAX_PHOTOS,
  updateCardSchema,
  validatePhotoFile,
} from "@/modules/cards/domain/validation";
import { logServerError } from "@/lib/logger";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseJsonStringArray(raw: FormDataEntryValue | null): string[] | null {
  if (typeof raw !== "string") return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.map((item) => (typeof item === "string" ? item : ""));
  } catch {
    return null;
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!id || id.length > 128) {
      return NextResponse.json({ error: "Invalid card ID." }, { status: 400 });
    }

    const contentType = request.headers.get("content-type") ?? "";
    let rawFields: Record<string, unknown>;
    const newPhotoFiles: File[] = [];
    let keepPhotoRefs: string[] | null = null;
    let bouquetPhotoFile: File | null = null;
    let removeBouquetPhoto = false;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const parsedCaptions = parseJsonStringArray(formData.get("photoCaptions"));
      rawFields = {
        ...(formData.has("recipientName")
          ? { recipientName: formData.get("recipientName") }
          : {}),
        ...(formData.has("senderName")
          ? { senderName: formData.get("senderName") }
          : {}),
        ...(formData.has("message") ? { message: formData.get("message") } : {}),
        ...(formData.has("theme") ? { theme: formData.get("theme") } : {}),
        ...(formData.has("occasionTitle")
          ? { occasionTitle: formData.get("occasionTitle") }
          : {}),
        ...(formData.has("specialDate")
          ? { specialDate: formData.get("specialDate") }
          : {}),
        ...(formData.has("bouquetPreset")
          ? { bouquetPreset: formData.get("bouquetPreset") }
          : {}),
        ...(formData.has("spotifyUrl")
          ? { spotifyUrl: formData.get("spotifyUrl") }
          : {}),
        ...(parsedCaptions !== null ? { photoCaptions: parsedCaptions } : {}),
      };
      const rawKeep = parseJsonStringArray(formData.get("keepPhotoRefs"));
      keepPhotoRefs = rawKeep ? rawKeep.filter(Boolean) : null;
      removeBouquetPhoto = formData.get("removeBouquetPhoto") === "true";
      const maybeBouquetPhoto = formData.get("bouquetPhoto");
      if (maybeBouquetPhoto instanceof File && maybeBouquetPhoto.size > 0) {
        bouquetPhotoFile = maybeBouquetPhoto;
      }
      for (const entry of formData.getAll("photos")) {
        if (entry instanceof File && entry.size > 0) {
          newPhotoFiles.push(entry);
        }
      }
    } else {
      const json = await request.json().catch(() => null);
      if (!json || typeof json !== "object") {
        return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
      }
      rawFields = json as Record<string, unknown>;
    }

    const parsed = updateCardSchema.safeParse(rawFields);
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

    const newPhotoExts: string[] = [];
    const baseRefs = keepPhotoRefs ?? [];
    if ((keepPhotoRefs !== null || newPhotoFiles.length > 0) && baseRefs.length + newPhotoFiles.length > MAX_PHOTOS) {
      return NextResponse.json(
        { error: `You can keep up to ${MAX_PHOTOS} polaroid photos per card.` },
        { status: 400 }
      );
    }
    for (const file of newPhotoFiles) {
      const validation = validatePhotoFile(file);
      if (!validation.ok) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      newPhotoExts.push(validation.ext);
    }

    const repo = getCardRepository();
    let bouquetPhotoRef: string | null | undefined = undefined;
    let nextBouquetPreset = parsed.data.bouquetPreset;

    if (bouquetPhotoFile && bouquetExt) {
      const bytes = new Uint8Array(await bouquetPhotoFile.arrayBuffer());
      const saved = await repo.savePhoto(bytes, bouquetPhotoFile.type, bouquetExt);
      bouquetPhotoRef = saved.ref;
      nextBouquetPreset = "custom";
    } else if (removeBouquetPhoto) {
      bouquetPhotoRef = null;
    }

    let finalPhotoRefs: string[] | undefined = undefined;
    if (keepPhotoRefs !== null || newPhotoFiles.length > 0) {
      const uploadedRefs: string[] = [];
      for (let i = 0; i < newPhotoFiles.length; i += 1) {
        const file = newPhotoFiles[i];
        const bytes = new Uint8Array(await file.arrayBuffer());
        const saved = await repo.savePhoto(bytes, file.type, newPhotoExts[i]);
        uploadedRefs.push(saved.ref);
      }

      finalPhotoRefs = [...baseRefs, ...uploadedRefs];
    }

    const updated = await repo.update(id, {
      recipientName: parsed.data.recipientName,
      senderName: parsed.data.senderName,
      message: parsed.data.message,
      theme: parsed.data.theme,
      occasionTitle: parsed.data.occasionTitle,
      specialDate: parsed.data.specialDate,
      bouquetPreset: nextBouquetPreset,
      bouquetPhotoRef,
      spotifyUrl: parsed.data.spotifyUrl,
      photoRefs: finalPhotoRefs,
      photoCaptions: parsed.data.photoCaptions,
    });

    if (!updated) {
      return NextResponse.json({ error: "Card not found." }, { status: 404 });
    }

    return NextResponse.json({ card: updated });
  } catch (error) {
    logServerError("PATCH /api/admin/cards/[id]", error);
    return NextResponse.json(
      { error: "Unable to update card. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!id || id.length > 128) {
      return NextResponse.json({ error: "Invalid card ID." }, { status: 400 });
    }

    const repo = getCardRepository();
    const removed = await repo.remove(id);
    if (!removed) {
      return NextResponse.json({ error: "Card not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    logServerError("DELETE /api/admin/cards/[id]", error);
    return NextResponse.json(
      { error: "Unable to delete card. Please try again." },
      { status: 500 }
    );
  }
}
