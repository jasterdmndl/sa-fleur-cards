import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND, DEMO_CARD_SLUG } from "@/config/brand";
import { getCardRepository } from "@/modules/cards/compose";
import { getDemoCard } from "@/modules/cards/demo-card";
import { slugSchema } from "@/modules/cards/domain/validation";
import { fetchSpotifyTrackMeta } from "@/modules/cards/spotify-oembed";
import { FlowerCardView } from "@/components/flower-card-view";

export const dynamic = "force-dynamic";

interface CardPageProps {
  params: Promise<{ slug: string }>;
}

async function resolveCard(slug: string) {
  if (slug === DEMO_CARD_SLUG) {
    return { card: getDemoCard(), isDemo: true };
  }
  const parsed = slugSchema.safeParse(slug);
  if (!parsed.success) {
    return null;
  }
  const repo = getCardRepository();
  const card = await repo.getBySlug(parsed.data);
  if (!card) return null;
  return { card, isDemo: false };
}

export async function generateMetadata({ params }: CardPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await resolveCard(slug);
  if (!resolved) {
    return {
      title: `Card Not Found | ${BRAND.name}`,
      robots: { index: false, follow: false },
    };
  }

  const { card, isDemo } = resolved;
  return {
    title: `A Bouquet Note for ${card.recipientName} | ${BRAND.shortName}`,
    description: `Tap the bouquet to open your handcrafted ${BRAND.name} note card and Spotify song.`,
    robots: isDemo ? undefined : { index: false, follow: false },
    openGraph: {
      title: `A Bouquet Note for ${card.recipientName}`,
      description: `Handcrafted with care by ${BRAND.name}. Tap to reveal the note and song.`,
      type: "website",
      siteName: BRAND.name,
    },
  };
}

export default async function CardPage({ params }: CardPageProps) {
  const { slug } = await params;
  const resolved = await resolveCard(slug);
  if (!resolved) {
    notFound();
  }

  const spotifyMeta = await fetchSpotifyTrackMeta(resolved.card.spotifyUrl);

  return (
    <FlowerCardView
      card={resolved.card}
      spotifyMeta={spotifyMeta}
      isDemo={resolved.isDemo}
    />
  );
}
