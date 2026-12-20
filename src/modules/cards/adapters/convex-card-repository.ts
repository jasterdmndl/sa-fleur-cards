import { ConvexHttpClient } from "convex/browser";
import { anyApi } from "convex/server";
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

interface ConvexCardRecord {
  id: string;
  slug: string;
  recipientName: string;
  senderName: string;
  message: string;
  theme: "cream" | "blush" | "noir";
  occasionTitle: string | null;
  specialDate: string | null;
  bouquetPreset: string | null;
  bouquetPhotoStorageId: string | null;
  bouquetImageUrl: string | null;
  spotifyUrl: string | null;
  photoStorageIds?: string[];
  photoUrls?: string[];
  photoCaptions?: string[];
  momentPhotoUrl?: string | null;
  momentExpiresAt?: number | null;
  views: number;
  createdAt: number;
  updatedAt: number;
}

function mapRecord(record: ConvexCardRecord): FlowerCard {
  const preset = record.bouquetPreset ?? DEFAULT_BOUQUET_PRESET_ID;
  const isExpired =
    !record.momentExpiresAt || record.momentExpiresAt <= Date.now();
  return {
    id: record.id,
    slug: record.slug,
    recipientName: record.recipientName,
    senderName: record.senderName,
    message: record.message,
    theme: record.theme,
    occasionTitle: record.occasionTitle ?? null,
    specialDate: record.specialDate ?? null,
    bouquetPreset: preset,
    bouquetPhotoRef: record.bouquetPhotoStorageId ?? null,
    bouquetImageUrl: record.bouquetImageUrl ?? getBouquetPresetById(preset).imageUrl,
    spotifyUrl: record.spotifyUrl,
    photoRefs: record.photoStorageIds ?? [],
    photoUrls: record.photoUrls ?? [],
    photoCaptions: record.photoCaptions ?? [],
    momentPhotoUrl: isExpired ? null : (record.momentPhotoUrl ?? null),
    momentExpiresAt: isExpired ? null : (record.momentExpiresAt ?? null),
    views: record.views,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export class ConvexCardRepository implements CardRepository {
  private readonly client: ConvexHttpClient;
  private readonly adminSecret: string;

  constructor(convexUrl: string, adminSecret: string) {
    if (!adminSecret || adminSecret.length < 16) {
      throw new Error("CONVEX_ADMIN_SECRET must be set (at least 16 chars).");
    }
    this.client = new ConvexHttpClient(convexUrl);
    this.adminSecret = adminSecret;
  }

  async getBySlug(slug: string): Promise<FlowerCard | null> {
    const doc = (await this.client.query(anyApi.cards.getBySlug, {
      slug,
    })) as ConvexCardRecord | null;
    return doc ? mapRecord(doc) : null;
  }

  async list(): Promise<FlowerCard[]> {
    const docs = (await this.client.query(anyApi.cards.list, {
      adminSecret: this.adminSecret,
    })) as ConvexCardRecord[];
    return docs.map(mapRecord);
  }

  async create(input: CreateCardInput): Promise<FlowerCard> {
    const doc = (await this.client.mutation(anyApi.cards.create, {
      adminSecret: this.adminSecret,
      slug: input.slug,
      recipientName: input.recipientName,
      senderName: input.senderName,
      message: input.message,
      theme: input.theme,
      occasionTitle: input.occasionTitle ?? undefined,
      specialDate: input.specialDate ?? undefined,
      bouquetPreset: input.bouquetPreset,
      bouquetPhotoStorageId: input.bouquetPhotoRef ?? undefined,
      spotifyUrl: input.spotifyUrl ?? undefined,
      photoStorageIds: input.photoRefs.length > 0 ? input.photoRefs : undefined,
      photoCaptions: input.photoCaptions.length > 0 ? input.photoCaptions : undefined,
    })) as ConvexCardRecord;
    return mapRecord(doc);
  }

  async update(id: string, input: UpdateCardInput): Promise<FlowerCard | null> {
    const doc = (await this.client.mutation(anyApi.cards.update, {
      adminSecret: this.adminSecret,
      id,
      recipientName: input.recipientName,
      senderName: input.senderName,
      message: input.message,
      theme: input.theme,
      occasionTitle: input.occasionTitle,
      specialDate: input.specialDate,
      bouquetPreset: input.bouquetPreset,
      bouquetPhotoStorageId: input.bouquetPhotoRef,
      spotifyUrl: input.spotifyUrl,
      photoStorageIds: input.photoRefs,
      photoCaptions: input.photoCaptions,
    })) as ConvexCardRecord | null;
    return doc ? mapRecord(doc) : null;
  }

  async remove(id: string): Promise<boolean> {
    return (await this.client.mutation(anyApi.cards.remove, {
      adminSecret: this.adminSecret,
      id,
    })) as boolean;
  }

  async incrementViews(slug: string): Promise<number | null> {
    return (await this.client.mutation(anyApi.cards.incrementViews, {
      slug,
    })) as number | null;
  }

  async savePhoto(bytes: Uint8Array, mimeType: string): Promise<SavedPhoto> {
    const uploadUrl = (await this.client.mutation(
      anyApi.cards.generateUploadUrl,
      { adminSecret: this.adminSecret }
    )) as string;

    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": mimeType },
      body: Buffer.from(bytes),
    });

    if (!response.ok) {
      throw new Error(`Photo upload failed with status ${response.status}.`);
    }

    const payload = (await response.json()) as { storageId?: string };
    if (!payload.storageId) {
      throw new Error("Convex upload did not return a storageId.");
    }

    return {
      ref: payload.storageId,
      url: "",
    };
  }

  async saveMomentPhoto(
    slug: string,
    bytes: Uint8Array,
    mimeType: string
  ): Promise<SavedMoment | null> {
    const existing = await this.getBySlug(slug);
    if (!existing) return null;

    const saved = await this.savePhoto(bytes, mimeType);
    const expiresAt = Date.now() + MOMENT_TTL_MS;
    const result = (await this.client.mutation(anyApi.cards.saveMoment, {
      adminSecret: this.adminSecret,
      slug,
      storageId: saved.ref,
      expiresAt,
    })) as SavedMoment | null;
    return result;
  }
}
