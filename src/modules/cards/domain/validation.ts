import { z } from "zod";
import { BOUQUET_PRESETS, DEFAULT_BOUQUET_PRESET_ID } from "@/config/brand";
import { parseSpotifyUrl } from "./media-url";

export const ALLOWED_PHOTO_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
export const MAX_PHOTOS = 3;

const ALLOWED_BOUQUET_IDS: [string, ...string[]] = [
  "custom",
  ...BOUQUET_PRESETS.map((preset) => preset.id),
];

export const cardThemeSchema = z.enum(["cream", "blush", "noir"]);
export const bouquetPresetSchema = z.enum(ALLOWED_BOUQUET_IDS);

export const slugSchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9-]{4,32}$/, "Invalid card link format.");

const optionalShortText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or less.`)
    .optional()
    .nullable()
    .transform((value) => (value && value.length > 0 ? value : null));

const optionalCaptionsSchema = z
  .array(z.string().trim().max(100, "Each photo caption must be 100 characters or less."))
  .max(MAX_PHOTOS)
  .optional()
  .transform((value) => value ?? []);

const optionalSpotifyUrlSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((value) => (value && value.length > 0 ? value : null))
  .refine(
    (value) => value === null || parseSpotifyUrl(value) !== null,
    "Enter a valid https://open.spotify.com track, album, or playlist link."
  )
  .transform((value) => (value ? parseSpotifyUrl(value)?.openUrl ?? null : null));

export const createCardSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(1, "Recipient name is required.")
    .max(80, "Recipient name must be 80 characters or less."),
  senderName: z
    .string()
    .trim()
    .min(1, "Sender name is required.")
    .max(80, "Sender name must be 80 characters or less."),
  message: z
    .string()
    .trim()
    .min(1, "Personal message is required.")
    .max(2000, "Message must be 2,000 characters or less."),
  theme: cardThemeSchema.default("cream"),
  occasionTitle: optionalShortText(80, "Occasion title"),
  specialDate: optionalShortText(40, "Special date"),
  bouquetPreset: bouquetPresetSchema.default(DEFAULT_BOUQUET_PRESET_ID),
  spotifyUrl: optionalSpotifyUrlSchema,
  photoCaptions: optionalCaptionsSchema,
});

export const updateCardSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(1, "Recipient name is required.")
    .max(80, "Recipient name must be 80 characters or less.")
    .optional(),
  senderName: z
    .string()
    .trim()
    .min(1, "Sender name is required.")
    .max(80, "Sender name must be 80 characters or less.")
    .optional(),
  message: z
    .string()
    .trim()
    .min(1, "Personal message is required.")
    .max(2000, "Message must be 2,000 characters or less.")
    .optional(),
  theme: cardThemeSchema.optional(),
  occasionTitle: optionalShortText(80, "Occasion title").optional(),
  specialDate: optionalShortText(40, "Special date").optional(),
  bouquetPreset: bouquetPresetSchema.optional(),
  spotifyUrl: optionalSpotifyUrlSchema.optional(),
  photoCaptions: optionalCaptionsSchema.optional(),
});

export function validatePhotoFile(file: File): { ok: true; ext: string } | { ok: false; error: string } {
  const ext = ALLOWED_PHOTO_TYPES[file.type as keyof typeof ALLOWED_PHOTO_TYPES];
  if (!ext) {
    return { ok: false, error: "Each photo must be a JPEG, PNG, or WebP image." };
  }
  if (file.size <= 0) {
    return { ok: false, error: "An uploaded photo is empty." };
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return { ok: false, error: "Each photo must be 4 MB or smaller." };
  }
  return { ok: true, ext };
}
