import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_BOUQUET_PRESET_ID, getBouquetPresetById } from "@/config/brand";
import type { CardRepository } from "../ports/card-repository";
import type {
  CreateCardInput,
  FlowerCard,
  SavedMoment,
  SavedPhoto,
  UpdateCardInput,
} from "../domain/types";
import { MOMENT_TTL_MS } from "../domain/types";
import { MAX_PHOTOS } from "../domain/validation";

interface StoredCardRecord {
  id: string;
  slug: string;
  recipientName: string;
  senderName: string;
  message: string;
  theme: "cream" | "blush" | "noir";
  occasionTitle?: string | null;
  specialDate?: string | null;
  bouquetPreset?: string;
  bouquetPhotoRef?: string | null;
  spotifyUrl: string | null;
  photoRefs?: string[];
  photoRef?: string | null;
  photoCaptions?: string[];
  momentPhotoRef?: string | null;
  momentExpiresAt?: number | null;
  views: number;
  createdAt: number;
  updatedAt: number;
}

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const SAFE_UPLOAD_NAME = /^[a-f0-9-]{36}\.(jpg|png|webp)$/;

function normalizePhotoRefs(record: StoredCardRecord): string[] {
  if (Array.isArray(record.photoRefs)) {
    return record.photoRefs.filter(Boolean).slice(0, MAX_PHOTOS);
  }
  if (record.photoRef) {
    return [record.photoRef];
  }
  return [];
}

// shortcut: local file storage for dev before Convex is configured; fails closed in production
export class LocalCardRepository implements CardRepository {
  private readonly dataDir: string;
  private readonly cardsFile: string;
  private readonly uploadsDir: string;

  constructor(baseDir = path.join(process.cwd(), ".local-data")) {
    this.dataDir = baseDir;
    this.cardsFile = path.join(baseDir, "cards.json");
    this.uploadsDir = path.join(baseDir, "uploads");
  }

  private async ensureDirs(): Promise<void> {
    await mkdir(this.dataDir, { recursive: true });
    await mkdir(this.uploadsDir, { recursive: true });
  }

  private async readAll(): Promise<StoredCardRecord[]> {
    await this.ensureDirs();
    try {
      const raw = await readFile(this.cardsFile, "utf8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as StoredCardRecord[]) : [];
    } catch {
      return [];
    }
  }

  private async writeAll(records: StoredCardRecord[]): Promise<void> {
    await this.ensureDirs();
    await writeFile(this.cardsFile, JSON.stringify(records, null, 2), "utf8");
  }

  private toPublicCard(record: StoredCardRecord): FlowerCard {
    const refs = normalizePhotoRefs(record);
    const bouquetPreset = record.bouquetPreset ?? DEFAULT_BOUQUET_PRESET_ID;
    const bouquetPhotoRef = record.bouquetPhotoRef ?? null;
    const bouquetImageUrl = bouquetPhotoRef
      ? `/api/uploads/${bouquetPhotoRef}`
      : getBouquetPresetById(bouquetPreset).imageUrl;
    const hasActiveMoment =
      Boolean(record.momentPhotoRef) &&
      Boolean(record.momentExpiresAt) &&
      (record.momentExpiresAt as number) > Date.now();

    return {
      id: record.id,
      slug: record.slug,
      recipientName: record.recipientName,
      senderName: record.senderName,
      message: record.message,
      theme: record.theme,
      occasionTitle: record.occasionTitle ?? null,
      specialDate: record.specialDate ?? null,
      bouquetPreset,
      bouquetPhotoRef,
      bouquetImageUrl,
      spotifyUrl: record.spotifyUrl ?? null,
      photoRefs: refs,
      photoUrls: refs.map((ref) => `/api/uploads/${ref}`),
      photoCaptions: Array.isArray(record.photoCaptions) ? record.photoCaptions : [],
      momentPhotoUrl: hasActiveMoment ? `/api/uploads/${record.momentPhotoRef}` : null,
      momentExpiresAt: hasActiveMoment ? (record.momentExpiresAt as number) : null,
      views: record.views,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  private async removePhotoFile(ref: string | null): Promise<void> {
    if (!ref || !SAFE_UPLOAD_NAME.test(ref)) return;
    const target = path.join(this.uploadsDir, ref);
    try {
      await unlink(target);
    } catch {
      // Ignore already-removed files during cleanup.
    }
  }

  async getBySlug(slug: string): Promise<FlowerCard | null> {
    const records = await this.readAll();
    const match = records.find((card) => card.slug === slug);
    return match ? this.toPublicCard(match) : null;
  }

  async list(): Promise<FlowerCard[]> {
    const records = await this.readAll();
    return records
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((card) => this.toPublicCard(card));
  }

  async create(input: CreateCardInput): Promise<FlowerCard> {
    const records = await this.readAll();
    if (records.some((card) => card.slug === input.slug)) {
      throw new Error("A card with this slug already exists.");
    }
    const now = Date.now();
    const record: StoredCardRecord = {
      id: randomUUID(),
      slug: input.slug,
      recipientName: input.recipientName,
      senderName: input.senderName,
      message: input.message,
      theme: input.theme,
      occasionTitle: input.occasionTitle,
      specialDate: input.specialDate,
      bouquetPreset: input.bouquetPreset,
      bouquetPhotoRef: input.bouquetPhotoRef,
      spotifyUrl: input.spotifyUrl,
      photoRefs: input.photoRefs.slice(0, MAX_PHOTOS),
      photoCaptions: input.photoCaptions.slice(0, MAX_PHOTOS),
      views: 0,
      createdAt: now,
      updatedAt: now,
    };
    records.unshift(record);
    await this.writeAll(records);
    return this.toPublicCard(record);
  }

  async update(id: string, input: UpdateCardInput): Promise<FlowerCard | null> {
    const records = await this.readAll();
    const index = records.findIndex((card) => card.id === id);
    if (index === -1) return null;

    const current = records[index];
    const currentRefs = normalizePhotoRefs(current);
    let nextRefs = currentRefs;

    if (input.photoRefs !== undefined) {
      nextRefs = input.photoRefs.slice(0, MAX_PHOTOS);
      const keepSet = new Set(nextRefs);
      for (const oldRef of currentRefs) {
        if (!keepSet.has(oldRef)) {
          await this.removePhotoFile(oldRef);
        }
      }
    }

    if (
      input.bouquetPhotoRef !== undefined &&
      current.bouquetPhotoRef &&
      current.bouquetPhotoRef !== input.bouquetPhotoRef
    ) {
      await this.removePhotoFile(current.bouquetPhotoRef);
    }

    const updated: StoredCardRecord = {
      id: current.id,
      slug: current.slug,
      recipientName: input.recipientName ?? current.recipientName,
      senderName: input.senderName ?? current.senderName,
      message: input.message ?? current.message,
      theme: input.theme ?? current.theme,
      occasionTitle:
        input.occasionTitle !== undefined ? input.occasionTitle : (current.occasionTitle ?? null),
      specialDate:
        input.specialDate !== undefined ? input.specialDate : (current.specialDate ?? null),
      bouquetPreset: input.bouquetPreset ?? current.bouquetPreset ?? DEFAULT_BOUQUET_PRESET_ID,
      bouquetPhotoRef:
        input.bouquetPhotoRef !== undefined
          ? input.bouquetPhotoRef
          : (current.bouquetPhotoRef ?? null),
      spotifyUrl: input.spotifyUrl !== undefined ? input.spotifyUrl : current.spotifyUrl,
      photoRefs: nextRefs,
      photoCaptions:
        input.photoCaptions !== undefined
          ? input.photoCaptions.slice(0, MAX_PHOTOS)
          : (current.photoCaptions ?? []),
      momentPhotoRef: current.momentPhotoRef ?? null,
      momentExpiresAt: current.momentExpiresAt ?? null,
      views: current.views,
      createdAt: current.createdAt,
      updatedAt: Date.now(),
    };

    records[index] = updated;
    await this.writeAll(records);
    return this.toPublicCard(updated);
  }

  async remove(id: string): Promise<boolean> {
    const records = await this.readAll();
    const target = records.find((card) => card.id === id);
    if (!target) return false;

    await this.removePhotoFile(target.bouquetPhotoRef ?? null);
    await this.removePhotoFile(target.momentPhotoRef ?? null);
    for (const ref of normalizePhotoRefs(target)) {
      await this.removePhotoFile(ref);
    }
    const remaining = records.filter((card) => card.id !== id);
    await this.writeAll(remaining);
    return true;
  }

  async incrementViews(slug: string): Promise<number | null> {
    const records = await this.readAll();
    const index = records.findIndex((card) => card.slug === slug);
    if (index === -1) return null;

    const nextViews = records[index].views + 1;
    records[index] = {
      ...records[index],
      views: nextViews,
    };
    await this.writeAll(records);
    return nextViews;
  }

  async savePhoto(bytes: Uint8Array, _mimeType: string, ext: string): Promise<SavedPhoto> {
    await this.ensureDirs();
    const safeExt = ext === "png" || ext === "webp" ? ext : "jpg";
    const filename = `${randomUUID()}.${safeExt}`;
    const destination = path.join(/*turbopackIgnore: true*/ this.uploadsDir, filename);
    await writeFile(destination, bytes);
    return {
      ref: filename,
      url: `/api/uploads/${filename}`,
    };
  }

  async saveMomentPhoto(
    slug: string,
    bytes: Uint8Array,
    mimeType: string,
    ext: string
  ): Promise<SavedMoment | null> {
    const records = await this.readAll();
    const index = records.findIndex((card) => card.slug === slug);
    if (index === -1) return null;

    const current = records[index];
    if (current.momentPhotoRef) {
      await this.removePhotoFile(current.momentPhotoRef);
    }

    const saved = await this.savePhoto(bytes, mimeType, ext);
    const expiresAt = Date.now() + MOMENT_TTL_MS;
    records[index] = {
      ...current,
      momentPhotoRef: saved.ref,
      momentExpiresAt: expiresAt,
      updatedAt: Date.now(),
    };
    await this.writeAll(records);

    return {
      momentPhotoUrl: saved.url,
      momentExpiresAt: expiresAt,
    };
  }

  async readPhoto(filename: string): Promise<{ bytes: Uint8Array; mimeType: string } | null> {
    if (!SAFE_UPLOAD_NAME.test(filename)) return null;
    const target = path.join(this.uploadsDir, filename);
    const resolved = path.resolve(target);
    const root = path.resolve(this.uploadsDir);
    if (!resolved.startsWith(root + path.sep)) return null;

    try {
      const buffer = await readFile(resolved);
      const ext = filename.split(".").pop() ?? "jpg";
      return {
        bytes: new Uint8Array(buffer),
        mimeType: MIME_BY_EXT[ext] ?? "application/octet-stream",
      };
    } catch {
      return null;
    }
  }
}
