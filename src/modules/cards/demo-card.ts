import type { FlowerCard } from "./domain/types";
import { BRAND, DEMO_CARD_SLUG, getBouquetPresetById } from "@/config/brand";

export function getDemoCard(): FlowerCard {
  const bouquet = getBouquetPresetById("sunflower-bundle");
  return {
    id: "demo-card",
    slug: DEMO_CARD_SLUG,
    recipientName: "Clara",
    senderName: "Mateo",
    occasionTitle: "Our 2nd Anniversary",
    specialDate: "February 14, 2026",
    message:
      "I still remember the afternoon we laughed until our coffee went cold and the rain stopped right as we stepped outside.\n\nEvery fuzzy wire petal in this sunflower bundle lasts longer than fresh stems—just like every quiet Sunday morning I hope we keep sharing for years to come.\n\nKeep the music spinning and flip through our snapshots whenever you miss me.",
    theme: "cream",
    bouquetPreset: bouquet.id,
    bouquetPhotoRef: null,
    bouquetImageUrl: bouquet.imageUrl,
    spotifyUrl: "https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v",
    photoRefs: [],
    photoUrls: BRAND.assets.gallery.slice(0, 3).map((item) => item.src),
    photoCaptions: [
      "Still my favorite smile",
      "Our quiet Sunday mornings",
      "Always choosing you",
    ],
    momentPhotoUrl: null,
    momentExpiresAt: null,
    views: 1,
    createdAt: Date.UTC(2026, 1, 14),
    updatedAt: Date.UTC(2026, 1, 14),
  };
}
