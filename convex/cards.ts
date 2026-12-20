import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";

const MAX_PHOTOS = 3;

const cardThemeValidator = v.union(
  v.literal("cream"),
  v.literal("blush"),
  v.literal("noir")
);

function assertAdminSecret(providedSecret: string): void {
  const expected = process.env.CONVEX_ADMIN_SECRET;
  if (!expected || expected.length < 16) {
    throw new Error("Server misconfiguration: CONVEX_ADMIN_SECRET is not set.");
  }
  if (providedSecret.length !== expected.length) {
    throw new Error("Unauthorized");
  }
  let mismatch = 0;
  for (let i = 0; i < expected.length; i += 1) {
    mismatch |= providedSecret.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  if (mismatch !== 0) {
    throw new Error("Unauthorized");
  }
}

async function resolvePhotoUrls(
  ctx: { storage: { getUrl: (id: Id<"_storage">) => Promise<string | null> } },
  ids: Id<"_storage">[] | undefined
): Promise<string[]> {
  if (!ids || ids.length === 0) return [];
  const urls = await Promise.all(ids.map((id) => ctx.storage.getUrl(id)));
  return urls.filter((url): url is string => Boolean(url));
}

async function resolveMoment(
  ctx: { storage: { getUrl: (id: Id<"_storage">) => Promise<string | null> } },
  storageId: Id<"_storage"> | undefined,
  expiresAt: number | undefined
): Promise<{ momentPhotoUrl: string | null; momentExpiresAt: number | null }> {
  if (!storageId || !expiresAt || expiresAt <= Date.now()) {
    return { momentPhotoUrl: null, momentExpiresAt: null };
  }
  const url = await ctx.storage.getUrl(storageId);
  if (!url) return { momentPhotoUrl: null, momentExpiresAt: null };
  return { momentPhotoUrl: url, momentExpiresAt: expiresAt };
}

function formatCard(
  doc: {
    _id: Id<"cards">;
    slug: string;
    recipientName: string;
    senderName: string;
    message: string;
    theme: "cream" | "blush" | "noir";
    occasionTitle?: string;
    specialDate?: string;
    bouquetPreset?: string;
    bouquetPhotoStorageId?: Id<"_storage">;
    spotifyUrl?: string;
    photoStorageIds?: Id<"_storage">[];
    photoCaptions?: string[];
    views: number;
    createdAt: number;
    updatedAt: number;
  },
  photoUrls: string[],
  bouquetImageUrl: string | null,
  moment: { momentPhotoUrl: string | null; momentExpiresAt: number | null }
) {
  return {
    id: doc._id,
    slug: doc.slug,
    recipientName: doc.recipientName,
    senderName: doc.senderName,
    message: doc.message,
    theme: doc.theme,
    occasionTitle: doc.occasionTitle ?? null,
    specialDate: doc.specialDate ?? null,
    bouquetPreset: doc.bouquetPreset ?? null,
    bouquetPhotoStorageId: doc.bouquetPhotoStorageId
      ? String(doc.bouquetPhotoStorageId)
      : null,
    bouquetImageUrl,
    spotifyUrl: doc.spotifyUrl ?? null,
    photoStorageIds: (doc.photoStorageIds ?? []).map((id) => String(id)),
    photoUrls,
    photoCaptions: doc.photoCaptions ?? [],
    momentPhotoUrl: moment.momentPhotoUrl,
    momentExpiresAt: moment.momentExpiresAt,
    views: doc.views,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const doc = await ctx.db
      .query("cards")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!doc) return null;
    const [photoUrls, bouquetImageUrl, moment] = await Promise.all([
      resolvePhotoUrls(ctx, doc.photoStorageIds),
      doc.bouquetPhotoStorageId
        ? ctx.storage.getUrl(doc.bouquetPhotoStorageId)
        : Promise.resolve(null),
      resolveMoment(ctx, doc.momentPhotoStorageId, doc.momentExpiresAt),
    ]);
    return formatCard(doc, photoUrls, bouquetImageUrl, moment);
  },
});

export const list = query({
  args: { adminSecret: v.string() },
  handler: async (ctx, args) => {
    assertAdminSecret(args.adminSecret);
    const docs = await ctx.db.query("cards").order("desc").collect();
    return Promise.all(
      docs.map(async (doc) => {
        const [photoUrls, bouquetImageUrl, moment] = await Promise.all([
          resolvePhotoUrls(ctx, doc.photoStorageIds),
          doc.bouquetPhotoStorageId
            ? ctx.storage.getUrl(doc.bouquetPhotoStorageId)
            : Promise.resolve(null),
          resolveMoment(ctx, doc.momentPhotoStorageId, doc.momentExpiresAt),
        ]);
        return formatCard(doc, photoUrls, bouquetImageUrl, moment);
      })
    );
  },
});

export const generateUploadUrl = mutation({
  args: { adminSecret: v.string() },
  handler: async (ctx, args) => {
    assertAdminSecret(args.adminSecret);
    return ctx.storage.generateUploadUrl();
  },
});

export const create = mutation({
  args: {
    adminSecret: v.string(),
    slug: v.string(),
    recipientName: v.string(),
    senderName: v.string(),
    message: v.string(),
    theme: cardThemeValidator,
    occasionTitle: v.optional(v.string()),
    specialDate: v.optional(v.string()),
    bouquetPreset: v.optional(v.string()),
    bouquetPhotoStorageId: v.optional(v.string()),
    spotifyUrl: v.optional(v.string()),
    photoStorageIds: v.optional(v.array(v.string())),
    photoCaptions: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    assertAdminSecret(args.adminSecret);
    const existing = await ctx.db
      .query("cards")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (existing) {
      throw new Error("A card with this slug already exists.");
    }

    const storageIds = (args.photoStorageIds ?? [])
      .slice(0, MAX_PHOTOS)
      .map((id) => id as Id<"_storage">);

    const now = Date.now();
    const id = await ctx.db.insert("cards", {
      slug: args.slug,
      recipientName: args.recipientName,
      senderName: args.senderName,
      message: args.message,
      theme: args.theme,
      occasionTitle: args.occasionTitle,
      specialDate: args.specialDate,
      bouquetPreset: args.bouquetPreset,
      bouquetPhotoStorageId: args.bouquetPhotoStorageId
        ? (args.bouquetPhotoStorageId as Id<"_storage">)
        : undefined,
      spotifyUrl: args.spotifyUrl,
      photoStorageIds: storageIds.length > 0 ? storageIds : undefined,
      photoCaptions: args.photoCaptions?.slice(0, MAX_PHOTOS),
      views: 0,
      createdAt: now,
      updatedAt: now,
    });

    const doc = await ctx.db.get(id);
    if (!doc) throw new Error("Failed to read created card.");
    const [photoUrls, bouquetImageUrl] = await Promise.all([
      resolvePhotoUrls(ctx, doc.photoStorageIds),
      doc.bouquetPhotoStorageId
        ? ctx.storage.getUrl(doc.bouquetPhotoStorageId)
        : Promise.resolve(null),
    ]);
    return formatCard(doc, photoUrls, bouquetImageUrl, {
      momentPhotoUrl: null,
      momentExpiresAt: null,
    });
  },
});

export const update = mutation({
  args: {
    adminSecret: v.string(),
    id: v.string(),
    recipientName: v.optional(v.string()),
    senderName: v.optional(v.string()),
    message: v.optional(v.string()),
    theme: v.optional(cardThemeValidator),
    occasionTitle: v.optional(v.union(v.string(), v.null())),
    specialDate: v.optional(v.union(v.string(), v.null())),
    bouquetPreset: v.optional(v.string()),
    bouquetPhotoStorageId: v.optional(v.union(v.string(), v.null())),
    spotifyUrl: v.optional(v.union(v.string(), v.null())),
    photoStorageIds: v.optional(v.array(v.string())),
    photoCaptions: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    assertAdminSecret(args.adminSecret);
    const cardId = args.id as Id<"cards">;
    const existing = await ctx.db.get(cardId);
    if (!existing) return null;

    const patch: {
      recipientName?: string;
      senderName?: string;
      message?: string;
      theme?: "cream" | "blush" | "noir";
      occasionTitle?: string | undefined;
      specialDate?: string | undefined;
      bouquetPreset?: string | undefined;
      bouquetPhotoStorageId?: Id<"_storage"> | undefined;
      spotifyUrl?: string | undefined;
      photoStorageIds?: Id<"_storage">[] | undefined;
      photoCaptions?: string[] | undefined;
      updatedAt: number;
    } = {
      updatedAt: Date.now(),
    };

    if (args.recipientName !== undefined) patch.recipientName = args.recipientName;
    if (args.senderName !== undefined) patch.senderName = args.senderName;
    if (args.message !== undefined) patch.message = args.message;
    if (args.theme !== undefined) patch.theme = args.theme;
    if (args.occasionTitle !== undefined) patch.occasionTitle = args.occasionTitle ?? undefined;
    if (args.specialDate !== undefined) patch.specialDate = args.specialDate ?? undefined;
    if (args.bouquetPreset !== undefined) patch.bouquetPreset = args.bouquetPreset;
    if (args.bouquetPhotoStorageId !== undefined) {
      if (
        existing.bouquetPhotoStorageId &&
        String(existing.bouquetPhotoStorageId) !== args.bouquetPhotoStorageId
      ) {
        await ctx.storage.delete(existing.bouquetPhotoStorageId);
      }
      patch.bouquetPhotoStorageId = args.bouquetPhotoStorageId
        ? (args.bouquetPhotoStorageId as Id<"_storage">)
        : undefined;
    }
    if (args.spotifyUrl !== undefined) {
      patch.spotifyUrl = args.spotifyUrl ?? undefined;
    }

    if (args.photoStorageIds !== undefined) {
      const nextIds = args.photoStorageIds
        .slice(0, MAX_PHOTOS)
        .map((id) => id as Id<"_storage">);
      const keepSet = new Set(nextIds.map((id) => String(id)));
      for (const oldId of existing.photoStorageIds ?? []) {
        if (!keepSet.has(String(oldId))) {
          await ctx.storage.delete(oldId);
        }
      }
      patch.photoStorageIds = nextIds.length > 0 ? nextIds : undefined;
    }

    if (args.photoCaptions !== undefined) {
      patch.photoCaptions = args.photoCaptions.slice(0, MAX_PHOTOS);
    }

    await ctx.db.patch(cardId, patch);
    const updated = await ctx.db.get(cardId);
    if (!updated) return null;
    const [photoUrls, bouquetImageUrl, moment] = await Promise.all([
      resolvePhotoUrls(ctx, updated.photoStorageIds),
      updated.bouquetPhotoStorageId
        ? ctx.storage.getUrl(updated.bouquetPhotoStorageId)
        : Promise.resolve(null),
      resolveMoment(ctx, updated.momentPhotoStorageId, updated.momentExpiresAt),
    ]);
    return formatCard(updated, photoUrls, bouquetImageUrl, moment);
  },
});

export const saveMoment = mutation({
  args: {
    adminSecret: v.string(),
    slug: v.string(),
    storageId: v.string(),
    expiresAt: v.number(),
  },
  handler: async (ctx, args) => {
    assertAdminSecret(args.adminSecret);
    const existing = await ctx.db
      .query("cards")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!existing) {
      await ctx.storage.delete(args.storageId as Id<"_storage">);
      return null;
    }

    if (
      existing.momentPhotoStorageId &&
      String(existing.momentPhotoStorageId) !== args.storageId
    ) {
      await ctx.storage.delete(existing.momentPhotoStorageId);
    }

    const storageId = args.storageId as Id<"_storage">;
    await ctx.db.patch(existing._id, {
      momentPhotoStorageId: storageId,
      momentExpiresAt: args.expiresAt,
      updatedAt: Date.now(),
    });

    const url = await ctx.storage.getUrl(storageId);
    if (!url) return null;
    return {
      momentPhotoUrl: url,
      momentExpiresAt: args.expiresAt,
    };
  },
});

export const purgeExpiredMoments = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const docs = await ctx.db.query("cards").collect();
    let purged = 0;

    for (const doc of docs) {
      if (doc.momentExpiresAt && doc.momentExpiresAt <= now) {
        if (doc.momentPhotoStorageId) {
          await ctx.storage.delete(doc.momentPhotoStorageId);
        }
        await ctx.db.patch(doc._id, {
          momentPhotoStorageId: undefined,
          momentExpiresAt: undefined,
        });
        purged += 1;
      }
    }

    return { purged };
  },
});

export const remove = mutation({
  args: { adminSecret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    assertAdminSecret(args.adminSecret);
    const cardId = args.id as Id<"cards">;
    const existing = await ctx.db.get(cardId);
    if (!existing) return false;
    if (existing.bouquetPhotoStorageId) {
      await ctx.storage.delete(existing.bouquetPhotoStorageId);
    }
    if (existing.momentPhotoStorageId) {
      await ctx.storage.delete(existing.momentPhotoStorageId);
    }
    for (const storageId of existing.photoStorageIds ?? []) {
      await ctx.storage.delete(storageId);
    }
    await ctx.db.delete(cardId);
    return true;
  },
});

export const incrementViews = mutation({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("cards")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!existing) return null;
    const nextViews = existing.views + 1;
    await ctx.db.patch(existing._id, { views: nextViews });
    return nextViews;
  },
});
