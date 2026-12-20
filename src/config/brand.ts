export interface BouquetPreset {
  id: string;
  name: string;
  imageUrl: string;
}

export const BOUQUET_PRESETS: readonly BouquetPreset[] = [
  {
    id: "sunflower-bundle",
    name: "Sunflower Bundle",
    imageUrl: "/images/bouquet-2.jpg",
  },
  {
    id: "pastel-dream",
    name: "Pastel Dream",
    imageUrl: "/images/bouquet-3.jpg",
  },
  {
    id: "mixed-floral",
    name: "Mixed Floral",
    imageUrl: "/images/bouquet-4.jpg",
  },
  {
    id: "classic-kraft",
    name: "Classic Kraft Bouquet",
    imageUrl: "/images/bouquet-1.jpg",
  },
  {
    id: "pixel-bouquet",
    name: "Pixel Bouquet",
    imageUrl: "/images/bouquet-sprite.gif",
  },
] as const;

export const DEFAULT_BOUQUET_PRESET_ID = "sunflower-bundle";

export function getBouquetPresetById(id: string | null | undefined): BouquetPreset {
  const match = BOUQUET_PRESETS.find((preset) => preset.id === id);
  return match ?? BOUQUET_PRESETS[0];
}

export const BRAND = {
  name: "SA Fleur Boutique",
  shortName: "SA Fleur",
  tagline: "Handcrafted fuzzy wire flower bouquets for every moment.",
  location: "Batangas City, Batangas, Philippines",
  phone: "+63 9913261854",
  phoneHref: "tel:+639913261854",
  shopUrl: "https://sa-fleur-boutique.vercel.app/",
  instagramUrl: "https://www.instagram.com/sa.fleur_boutique/",
  instagramHandle: "@sa.fleur_boutique",
  facebookUrl: "https://www.facebook.com/profile.php?id=61592565732387",
  messengerUrl: "https://www.facebook.com/messages/t/61592565732387/",
  businessHours: "Mon - Sun: 9:00 AM - 5:00 PM",
  logoUrl: "/images/sa-fleur-logo.jpg",
  assets: {
    botanicalBg: "/images/botanical-bg.png",
    bouquetSprite: "/images/bouquet-sprite.gif",
    logo: "/images/sa-fleur-logo.jpg",
    gallery: [
      { src: "/images/bouquet-2.jpg", alt: "Sunflower Bundle fuzzy wire bouquet" },
      { src: "/images/bouquet-3.jpg", alt: "Pastel Dream fuzzy wire bouquet" },
      { src: "/images/bouquet-4.jpg", alt: "Mixed Floral fuzzy wire bouquet" },
      { src: "/images/bouquet-1.jpg", alt: "Classic kraft-wrapped bouquet" },
    ],
  },
} as const;

export const CARD_THEMES = {
  cream: {
    id: "cream",
    label: "Cream",
    description: "Warm champagne stationery with subtle gold trim",
    swatch: "#F3E6D0",
    accentSwatch: "#D4AF37",
  },
  blush: {
    id: "blush",
    label: "Blush",
    description: "Soft rose paper with muted dusty rose framing",
    swatch: "#F6E2E5",
    accentSwatch: "#B86B77",
  },
  noir: {
    id: "noir",
    label: "Noir",
    description: "Evening espresso stock with warm antique gold",
    swatch: "#221E1B",
    accentSwatch: "#DFBE5A",
  },
} as const;

export type CardThemeId = keyof typeof CARD_THEMES;
export const CARD_THEME_LIST = Object.values(CARD_THEMES);

export const DEMO_CARD_SLUG = "demo";
