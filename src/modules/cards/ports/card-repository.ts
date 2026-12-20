import type {
  CreateCardInput,
  FlowerCard,
  SavedMoment,
  SavedPhoto,
  UpdateCardInput,
} from "../domain/types";

export interface CardRepository {
  getBySlug(slug: string): Promise<FlowerCard | null>;
  list(): Promise<FlowerCard[]>;
  create(input: CreateCardInput): Promise<FlowerCard>;
  update(id: string, input: UpdateCardInput): Promise<FlowerCard | null>;
  remove(id: string): Promise<boolean>;
  incrementViews(slug: string): Promise<number | null>;
  savePhoto(bytes: Uint8Array, mimeType: string, ext: string): Promise<SavedPhoto>;
  saveMomentPhoto(
    slug: string,
    bytes: Uint8Array,
    mimeType: string,
    ext: string
  ): Promise<SavedMoment | null>;
  readPhoto?(filename: string): Promise<{ bytes: Uint8Array; mimeType: string } | null>;
}
