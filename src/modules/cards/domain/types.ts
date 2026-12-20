export type CardTheme = "cream" | "blush" | "noir";

export const MOMENT_TTL_DAYS = 14;
export const MOMENT_TTL_MS = MOMENT_TTL_DAYS * 24 * 60 * 60 * 1000;

export interface SpotifyTrackMeta {
  title: string;
  thumbnailUrl: string | null;
}

export interface FlowerCard {
  id: string;
  slug: string;
  recipientName: string;
  senderName: string;
  message: string;
  theme: CardTheme;
  occasionTitle: string | null;
  specialDate: string | null;
  bouquetPreset: string;
  bouquetPhotoRef: string | null;
  bouquetImageUrl: string;
  spotifyUrl: string | null;
  photoRefs: string[];
  photoUrls: string[];
  photoCaptions: string[];
  momentPhotoUrl: string | null;
  momentExpiresAt: number | null;
  views: number;
  createdAt: number;
  updatedAt: number;
}

export interface CreateCardInput {
  slug: string;
  recipientName: string;
  senderName: string;
  message: string;
  theme: CardTheme;
  occasionTitle: string | null;
  specialDate: string | null;
  bouquetPreset: string;
  bouquetPhotoRef: string | null;
  spotifyUrl: string | null;
  photoRefs: string[];
  photoCaptions: string[];
}

export interface UpdateCardInput {
  recipientName?: string;
  senderName?: string;
  message?: string;
  theme?: CardTheme;
  occasionTitle?: string | null;
  specialDate?: string | null;
  bouquetPreset?: string;
  bouquetPhotoRef?: string | null;
  spotifyUrl?: string | null;
  photoRefs?: string[];
  photoCaptions?: string[];
}

export interface SavedPhoto {
  ref: string;
  url: string;
}

export interface SavedMoment {
  momentPhotoUrl: string;
  momentExpiresAt: number;
}
