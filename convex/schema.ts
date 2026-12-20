import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  cards: defineTable({
    slug: v.string(),
    recipientName: v.string(),
    senderName: v.string(),
    message: v.string(),
    theme: v.union(v.literal("cream"), v.literal("blush"), v.literal("noir")),
    occasionTitle: v.optional(v.string()),
    specialDate: v.optional(v.string()),
    bouquetPreset: v.optional(v.string()),
    bouquetPhotoStorageId: v.optional(v.id("_storage")),
    spotifyUrl: v.optional(v.string()),
    photoStorageIds: v.optional(v.array(v.id("_storage"))),
    photoCaptions: v.optional(v.array(v.string())),
    momentPhotoStorageId: v.optional(v.id("_storage")),
    momentExpiresAt: v.optional(v.number()),
    views: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_slug", ["slug"]),
});
