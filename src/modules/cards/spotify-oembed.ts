import type { SpotifyTrackMeta } from "./domain/types";
import { parseSpotifyUrl } from "./domain/media-url";

interface SpotifyOEmbedResponse {
  title?: unknown;
  thumbnail_url?: unknown;
}

export async function fetchSpotifyTrackMeta(
  spotifyUrl: string | null
): Promise<SpotifyTrackMeta | null> {
  if (!spotifyUrl) return null;
  const parsed = parseSpotifyUrl(spotifyUrl);
  if (!parsed) return null;

  try {
    const endpoint = `https://open.spotify.com/oembed?url=${encodeURIComponent(parsed.openUrl)}`;
    const response = await fetch(endpoint, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(3000),
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as SpotifyOEmbedResponse;
    const title = typeof payload.title === "string" && payload.title.trim()
      ? payload.title.trim()
      : null;
    const thumbnailUrl =
      typeof payload.thumbnail_url === "string" &&
      payload.thumbnail_url.startsWith("https://")
        ? payload.thumbnail_url
        : null;

    if (!title && !thumbnailUrl) return null;
    return {
      title: title ?? "Dedicated Spotify track",
      thumbnailUrl,
    };
  } catch {
    return null;
  }
}
