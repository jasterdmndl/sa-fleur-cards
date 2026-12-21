import QRCode from "qrcode";
import { describe, expect, it } from "vitest";
import {
  isInCenterCutout,
  isInFinderEye,
  resolveCtaLine,
  resolveSealLabel,
} from "../custom-qr-renderer";

describe("custom-qr-renderer helpers", () => {
  it("keeps the center cutout under 15% of QR modules and clear of finder eyes", () => {
    const qr = QRCode.create("https://safleur.vercel.app/c/demo", {
      errorCorrectionLevel: "H",
    });
    const size = qr.modules.size;
    let cutoutCount = 0;

    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (isInCenterCutout(row, col, size)) {
          cutoutCount += 1;
          expect(isInFinderEye(row, col, size)).toBe(false);
        }
      }
    }

    const ratio = cutoutCount / (size * size);
    expect(ratio).toBeLessThan(0.15);
  });

  it("resolves seal labels with trim, 5-char cap, and monogram fallback", () => {
    expect(
      resolveSealLabel({
        sealContent: "monogram",
        customSealText: "99",
        monogram: "M & C",
      })
    ).toBe("M & C");

    expect(
      resolveSealLabel({
        sealContent: "custom",
        customSealText: "  14FEB26  ",
        monogram: "M & C",
      })
    ).toBe("14FEB");

    expect(
      resolveSealLabel({
        sealContent: "custom",
        customSealText: "   ",
        monogram: "M & C",
      })
    ).toBe("M & C");
  });

  it("resolves CTA lines with default fallback and 36-char truncation", () => {
    expect(resolveCtaLine("   ")).toBe("Scan for your surprise");
    expect(resolveCtaLine("Scan me")).toBe("Scan me");
    const longText = "A".repeat(45);
    const result = resolveCtaLine(longText);
    expect(result.length).toBe(36);
    expect(result.endsWith("…")).toBe(true);
  });
});
