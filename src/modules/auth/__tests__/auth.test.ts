import { afterEach, describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "../session";
import { checkRateLimit, resetRateLimitsForTests } from "../rate-limit";

const TEST_SECRET = "test-session-secret-that-is-32-chars-long";

afterEach(() => {
  resetRateLimitsForTests();
});

describe("session token signing", () => {
  it("accepts valid unexpired tokens", () => {
    const now = 1_700_000_000_000;
    const token = createSessionToken(now, TEST_SECRET);
    expect(verifySessionToken(token, now + 1000, TEST_SECRET)).toBe(true);
  });

  it("rejects tampered, expired, or wrong-secret tokens", () => {
    const now = 1_700_000_000_000;
    const token = createSessionToken(now, TEST_SECRET);
    expect(verifySessionToken(`${token}x`, now + 1000, TEST_SECRET)).toBe(false);
    expect(verifySessionToken(token, now + 1000 * 60 * 60 * 24 * 8, TEST_SECRET)).toBe(false);
    expect(verifySessionToken(token, now + 1000, "another-secret-at-least-32-chars-long")).toBe(
      false
    );
  });
});

describe("rate limiter", () => {
  it("blocks requests over the limit until window resets", () => {
    const t0 = 1_700_000_000_000;
    expect(checkRateLimit("ip:1", 2, 10_000, t0).allowed).toBe(true);
    expect(checkRateLimit("ip:1", 2, 10_000, t0 + 100).allowed).toBe(true);
    const blocked = checkRateLimit("ip:1", 2, 10_000, t0 + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    expect(checkRateLimit("ip:1", 2, 10_000, t0 + 10_001).allowed).toBe(true);
  });
});
