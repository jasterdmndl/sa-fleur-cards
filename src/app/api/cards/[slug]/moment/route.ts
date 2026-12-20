import { NextResponse } from "next/server";
import { DEMO_CARD_SLUG } from "@/config/brand";
import { getCardRepository } from "@/modules/cards/compose";
import { slugSchema, validatePhotoFile } from "@/modules/cards/domain/validation";
import { checkRateLimit, getClientIp } from "@/modules/auth/rate-limit";
import { logServerError } from "@/lib/logger";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    if (slug === DEMO_CARD_SLUG) {
      return NextResponse.json(
        { error: "Demo mode does not save photos to the server. Download it directly to your phone!" },
        { status: 400 }
      );
    }

    const parsedSlug = slugSchema.safeParse(slug);
    if (!parsedSlug.success) {
      return NextResponse.json({ error: "Invalid card link." }, { status: 400 });
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`moment:${ip}:${parsedSlug.data}`, 10, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many uploads right now. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const formData = await request.formData().catch(() => null);
    const photo = formData?.get("photo");
    if (!(photo instanceof File) || photo.size <= 0) {
      return NextResponse.json({ error: "Please capture or choose a photo first." }, { status: 400 });
    }

    const validation = validatePhotoFile(photo);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const repo = getCardRepository();
    const bytes = new Uint8Array(await photo.arrayBuffer());
    const saved = await repo.saveMomentPhoto(
      parsedSlug.data,
      bytes,
      photo.type,
      validation.ext
    );

    if (!saved) {
      return NextResponse.json({ error: "Card not found." }, { status: 404 });
    }

    return NextResponse.json(saved, { status: 200 });
  } catch (error) {
    logServerError("POST /api/cards/[slug]/moment", error);
    return NextResponse.json(
      { error: "Could not save your photo right now. Please try again or download it instead." },
      { status: 500 }
    );
  }
}
