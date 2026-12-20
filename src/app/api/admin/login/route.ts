import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAdminCookieOptions,
  verifyAdminPassword,
} from "@/modules/auth/session";
import { checkRateLimit, getClientIp } from "@/modules/auth/rate-limit";
import { logServerError } from "@/lib/logger";

const loginSchema = z.object({
  password: z.string().min(1, "Password is required.").max(200),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a few minutes and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter your admin password." },
        { status: 400 }
      );
    }

    if (!verifyAdminPassword(parsed.data.password)) {
      return NextResponse.json(
        { error: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
    return response;
  } catch (error) {
    logServerError("POST /api/admin/login", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Check server configuration." },
      { status: 500 }
    );
  }
}
