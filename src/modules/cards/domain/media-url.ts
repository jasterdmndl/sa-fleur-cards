export interface ParsedSpotifyUrl {
  provider: "spotify";
  kind: "track" | "playlist" | "album";
  id: string;
  uri: string;
  embedUrl: string;
  openUrl: string;
}

const SPOTIFY_PATH_RE = /^\/(?:intl-[a-z]{2}\/)?(track|playlist|album)\/([A-Za-z0-9]{10,40})\/?$/;

export function parseSpotifyUrl(raw: string): ParsedSpotifyUrl | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" || url.hostname !== "open.spotify.com") {
    return null;
  }

  const match = SPOTIFY_PATH_RE.exec(url.pathname);
  if (!match) return null;

  const kind = match[1] as "track" | "playlist" | "album";
  const id = match[2];
  return {
    provider: "spotify",
    kind,
    id,
    uri: `spotify:${kind}:${id}`,
    embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`,
    openUrl: `https://open.spotify.com/${kind}/${id}`,
  };
}
