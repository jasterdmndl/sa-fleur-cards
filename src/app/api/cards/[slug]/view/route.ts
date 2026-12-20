import { NextResponse } from "next/server";
import { DEMO_CARD_SLUG } from "@/config/brand";
import { getCardRepository } from "@/modules/cards/compose";
import { slugSchema } from "@/modules/cards/domain/validation";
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
      return NextResponse.json({ views: null });
    }

    const parsed = slugSchema.safeParse(slug);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid card link." }, { status: 400 });
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`card-view:${ip}:${parsed.data}`, 30, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ views: null }, { status: 429 });
    }

    const repo = getCardRepository();
    const views = await repo.incrementViews(parsed.data);
    if (views === null) {
      return NextResponse.json({ error: "Card not found." }, { status: 404 });
    }

    return NextResponse.json({ views });
  } catch (error) {
    logServerError("POST /api/cards/[slug]/view", error);
    return NextResponse.json({ error: "Unable to record view." }, { status: 500 });
  }
}
