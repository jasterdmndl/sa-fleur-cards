import { NextResponse } from "next/server";
import { getCardRepository, isUsingLocalStorage } from "@/modules/cards/compose";
import { logServerError } from "@/lib/logger";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ filename: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    if (!isUsingLocalStorage()) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { filename } = await context.params;
    const repo = getCardRepository();
    if (!repo.readPhoto) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const file = await repo.readPhoto(filename);
    if (!file) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return new NextResponse(Buffer.from(file.bytes), {
      status: 200,
      headers: {
        "Content-Type": file.mimeType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    logServerError("GET /api/uploads/[filename]", error);
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
