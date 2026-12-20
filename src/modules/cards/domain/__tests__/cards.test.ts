import { describe, expect, it } from "vitest";
import { parseSpotifyUrl } from "../media-url";
import { getCoupleMonogram } from "../monogram";
import { createCardSchema, MAX_PHOTOS, slugSchema } from "../validation";
import { generateCardSlug } from "../slug";

describe("parseSpotifyUrl", () => {
  it("parses valid Spotify track, playlist, and album URLs with uri", () => {
    expect(
      parseSpotifyUrl("https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v?si=abc")
    ).toEqual({
      provider: "spotify",
      kind: "track",
      id: "0tgVpDi06FyKpA1z0VMD4v",
      uri: "spotify:track:0tgVpDi06FyKpA1z0VMD4v",
      embedUrl:
        "https://open.spotify.com/embed/track/0tgVpDi06FyKpA1z0VMD4v?utm_source=generator&theme=0",
      openUrl: "https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v",
    });

    const playlist = parseSpotifyUrl(
      "https://open.spotify.com/intl-en/playlist/37i9dQZF1DXcBWIGoYBM5M"
    );
    expect(playlist?.kind).toBe("playlist");
    expect(playlist?.uri).toBe("spotify:playlist:37i9dQZF1DXcBWIGoYBM5M");

    const album = parseSpotifyUrl("https://open.spotify.com/album/3T4tUhGYeRNVUGevb0wThu");
    expect(album?.kind).toBe("album");
    expect(album?.uri).toBe("spotify:album:3T4tUhGYeRNVUGevb0wThu");
  });

  it("rejects non-HTTPS, non-Spotify, or YouTube URLs", () => {
    expect(parseSpotifyUrl("http://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v")).toBeNull();
    expect(parseSpotifyUrl("javascript:alert(1)")).toBeNull();
    expect(parseSpotifyUrl("https://evil.com/track/0tgVpDi06FyKpA1z0VMD4v")).toBeNull();
    expect(parseSpotifyUrl("https://youtu.be/2Vv-BfVoq4g")).toBeNull();
    expect(parseSpotifyUrl("https://open.spotify.com/artist/0tgVpDi06FyKpA1z0VMD4v")).toBeNull();
  });
});

describe("slug generation and Spotify-only card validation", () => {
  it("generates unique URL-safe unlisted slugs", () => {
    const first = generateCardSlug();
    const second = generateCardSlug();
    expect(slugSchema.safeParse(first).success).toBe(true);
    expect(first).toHaveLength(8);
    expect(first).not.toBe(second);
  });

  it("normalizes valid Spotify-only card input and enforces max photos constant", () => {
    expect(MAX_PHOTOS).toBe(3);

    const ok = createCardSchema.safeParse({
      recipientName: "  Clara ",
      senderName: " Mateo ",
      message: "Happy anniversary!",
      theme: "blush",
      spotifyUrl: "https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v?si=tracking",
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.recipientName).toBe("Clara");
      expect(ok.data.bouquetPreset).toBe("sunflower-bundle");
      expect(ok.data.spotifyUrl).toBe("https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v");
      expect("youtubeUrl" in ok.data).toBe(false);
    }

    const customBouquet = createCardSchema.safeParse({
      recipientName: "Clara",
      senderName: "Mateo",
      message: "For you",
      bouquetPreset: "pastel-dream",
    });
    expect(customBouquet.success).toBe(true);
    if (customBouquet.success) {
      expect(customBouquet.data.bouquetPreset).toBe("pastel-dream");
    }

    const badBouquet = createCardSchema.safeParse({
      recipientName: "Clara",
      senderName: "Mateo",
      message: "For you",
      bouquetPreset: "nonexistent-bouquet",
    });
    expect(badBouquet.success).toBe(false);

    const bad = createCardSchema.safeParse({
      recipientName: "Clara",
      senderName: "Mateo",
      message: "Hi",
      spotifyUrl: "https://www.youtube.com/watch?v=2Vv-BfVoq4g",
    });
    expect(bad.success).toBe(false);
  });

  it("builds couple monograms and validates story fields", () => {
    expect(getCoupleMonogram("mateo", "clara")).toBe("M & C");
    expect(getCoupleMonogram("", "Clara")).toBe("C");

    const story = createCardSchema.safeParse({
      recipientName: "Clara",
      senderName: "Mateo",
      message: "Our story",
      occasionTitle: "  Our 2nd Anniversary  ",
      specialDate: "February 14, 2026",
      photoCaptions: ["  First coffee  ", "Sunday morning"],
    });
    expect(story.success).toBe(true);
    if (story.success) {
      expect(story.data.occasionTitle).toBe("Our 2nd Anniversary");
      expect(story.data.specialDate).toBe("February 14, 2026");
      expect(story.data.photoCaptions).toEqual(["First coffee", "Sunday morning"]);
    }
  });
});
