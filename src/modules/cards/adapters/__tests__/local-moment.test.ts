import { describe, expect, it } from "vitest";
import { mkdtemp, rm, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { LocalCardRepository } from "../local-card-repository";
import { MOMENT_TTL_DAYS, MOMENT_TTL_MS } from "../../domain/types";

describe("LocalCardRepository moment 14-day lifecycle", () => {
  it("saves a photobooth moment with 14-day expiry and hides it after expiry", async () => {
    expect(MOMENT_TTL_DAYS).toBe(14);
    expect(MOMENT_TTL_MS).toBe(14 * 24 * 60 * 60 * 1000);

    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "sa-fleur-moment-"));
    try {
      const repo = new LocalCardRepository(tmpDir);
      const card = await repo.create({
        slug: "momenttest",
        recipientName: "Clara",
        senderName: "Mateo",
        message: "Smile!",
        theme: "cream",
        occasionTitle: null,
        specialDate: null,
        bouquetPreset: "sunflower-bundle",
        bouquetPhotoRef: null,
        spotifyUrl: null,
        photoRefs: [],
        photoCaptions: [],
      });

      const saved = await repo.saveMomentPhoto(
        card.slug,
        new Uint8Array([137, 80, 78, 71]),
        "image/png",
        "png"
      );
      expect(saved).not.toBeNull();
      expect(saved?.momentPhotoUrl).toMatch(/^\/api\/uploads\/.+\.png$/);
      expect(saved?.momentExpiresAt).toBeGreaterThan(Date.now() + 13 * 24 * 60 * 60 * 1000);

      const loaded = await repo.getBySlug(card.slug);
      expect(loaded?.momentPhotoUrl).toBe(saved?.momentPhotoUrl);

      // Force expiry in the stored JSON and verify lazy expiry hides it.
      const cardsFile = path.join(tmpDir, "cards.json");
      const raw = JSON.parse(await readFile(cardsFile, "utf8"));
      raw[0].momentExpiresAt = Date.now() - 1000;
      await writeFile(cardsFile, JSON.stringify(raw, null, 2), "utf8");

      const expired = await repo.getBySlug(card.slug);
      expect(expired?.momentPhotoUrl).toBeNull();
      expect(expired?.momentExpiresAt).toBeNull();
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });
});
