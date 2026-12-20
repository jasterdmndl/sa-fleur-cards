"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { BRAND, getBouquetPresetById } from "@/config/brand";
import type { FlowerCard, SpotifyTrackMeta } from "@/modules/cards/domain/types";
import { getCoupleMonogram } from "@/modules/cards/domain/monogram";
import { PixelBlossom, PixelBurst, PixelSparkle } from "@/components/pixel-flowers";
import { FuzzyWireBloom } from "@/components/fuzzy-wire-bloom";
import { UnwrapCurtain } from "@/components/unwrap-curtain";
import { WaxEnvelope } from "@/components/wax-envelope";
import {
  SpotifyMusicDisc,
  type SpotifyMusicDiscHandle,
} from "@/components/spotify-music-disc";
import { PolaroidStack } from "@/components/polaroid-stack";
import { CaptureMoment } from "@/components/capture-moment";
import { formatShortDate } from "@/lib/utils";

interface FlowerCardViewProps {
  card: FlowerCard;
  spotifyMeta: SpotifyTrackMeta | null;
  isDemo?: boolean;
}

type Stage =
  | "prelude"
  | "unwrapping"
  | "bouquet"
  | "exploding"
  | "envelope"
  | "opening"
  | "story";

const CHAPTER_LABELS = [
  { id: "prelude", label: "Surprise" },
  { id: "bouquet", label: "Bouquet" },
  { id: "envelope", label: "Letter" },
  { id: "story", label: "Memories" },
] as const;

export function FlowerCardView({
  card,
  spotifyMeta,
  isDemo = false,
}: FlowerCardViewProps) {
  const [stage, setStage] = useState<Stage>("prelude");
  const [burstKey, setBurstKey] = useState(0);
  const musicDiscRef = useRef<SpotifyMusicDiscHandle | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isDemo) return;
    fetch(`/api/cards/${encodeURIComponent(card.slug)}/view`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {
      // View tracking is best-effort and must never interrupt the story.
    });
  }, [card.slug, isDemo]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handleUnwrap() {
    if (stage !== "prelude") return;
    musicDiscRef.current?.playFromUserGesture();
    setStage("unwrapping");
    timerRef.current = setTimeout(() => {
      setStage("bouquet");
    }, 1850);
  }

  function handleBouquetTap() {
    if (stage !== "bouquet") return;
    musicDiscRef.current?.playFromUserGesture();
    setBurstKey((prev) => prev + 1);
    setStage("exploding");

    timerRef.current = setTimeout(() => {
      setStage("envelope");
    }, 390);
  }

  function handleEnvelopeOpen() {
    if (stage !== "envelope") return;
    setStage("opening");
    musicDiscRef.current?.playFromUserGesture({ expandIfBlocked: true });

    timerRef.current = setTimeout(() => {
      setStage("story");
    }, 520);
  }

  function handleReplay() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setStage("prelude");
  }

  const themeClass = `card-theme-${card.theme}`;
  const isPixelBouquet = card.bouquetPreset === "pixel-bouquet" && !card.bouquetPhotoRef;
  const bouquetLabel =
    card.bouquetPreset === "custom"
      ? "Custom Bouquet"
      : getBouquetPresetById(card.bouquetPreset).name;
  const postmarkDate = card.specialDate || formatShortDate(card.createdAt);
  const monogram = getCoupleMonogram(card.senderName, card.recipientName);
  const activeChapter =
    stage === "prelude" || stage === "unwrapping"
      ? 0
      : stage === "bouquet" || stage === "exploding"
        ? 1
        : stage === "envelope" || stage === "opening"
          ? 2
          : 3;

  const paragraphs = card.message
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div
      className={`${themeClass} botanical-layer min-h-[100dvh] w-full`}
      style={{ background: "var(--card-backdrop)", color: "var(--card-ink)" }}
    >
      <PixelBurst key={burstKey} active={burstKey > 0 && stage === "exploding"} />
      <UnwrapCurtain active={stage === "unwrapping"} theme={card.theme} monogram={monogram} />

      <div
        className={`relative z-10 mx-auto flex min-h-[100dvh] w-full flex-col justify-between px-5 pt-6 transition-[max-width] duration-500 ${
          stage === "story"
            ? "max-w-[460px] pb-40 md:max-w-4xl md:px-8"
            : "max-w-[460px] pb-32"
        }`}
      >
        <header className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="font-[family-name:var(--font-heading)] text-lg font-bold tracking-tight"
            style={{ color: "var(--card-ink)" }}
          >
            {BRAND.shortName}
          </Link>

          <nav aria-label="Story progress" className="flex items-center gap-1.5">
            {CHAPTER_LABELS.map((chapter, index) => (
              <span
                key={chapter.id}
                title={chapter.label}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: index === activeChapter ? "20px" : "6px",
                  backgroundColor:
                    index <= activeChapter ? "var(--card-accent)" : "var(--card-line)",
                }}
              />
            ))}
          </nav>

          {isDemo ? (
            <span
              className="rounded-full border px-3 py-1 text-[11px] font-medium"
              style={{
                borderColor: "var(--card-line)",
                color: "var(--card-accent)",
                backgroundColor: "var(--card-paper)",
              }}
            >
              Sample
            </span>
          ) : (
            <span className="text-xs" style={{ color: "var(--card-ink-muted)" }}>
              {postmarkDate}
            </span>
          )}
        </header>

        <main className="flex flex-1 flex-col justify-center py-6">
          {/* Chapter 0: Quiet Poetic Surprise Prelude */}
          {stage === "prelude" ? (
            <div className="relative flex flex-col items-center px-2 py-4 text-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-3xl"
                style={{ backgroundColor: "var(--card-accent)" }}
              />

              <div className="relative z-10">
                <FuzzyWireBloom theme={card.theme} />
              </div>

              <span
                aria-hidden="true"
                className="poetic-rise relative z-10 -mt-2 flex h-10 w-10 items-center justify-center rounded-full border border-[#a8841f] bg-[radial-gradient(circle_at_32%_28%,#f2d87f_0%,#d4af37_48%,#9f7b18_100%)] font-[family-name:var(--font-heading)] text-[10px] font-bold tracking-wider text-[#241c05] shadow-[0_8px_20px_rgba(138,109,20,0.28)]"
                style={{ animationDelay: "180ms" }}
              >
                {monogram}
              </span>

              <p
                className="poetic-rise relative z-10 mt-5 font-[family-name:var(--font-heading)] text-lg italic"
                style={{ color: "var(--card-ink-muted)", animationDelay: "480ms" }}
              >
                Someone thought of you today…
              </p>

              <h1
                className="poetic-rise relative z-10 mt-2.5 max-w-[18ch] text-balance font-[family-name:var(--font-heading)] text-[1.75rem] font-medium leading-[1.28] tracking-[-0.02em] sm:text-3xl"
                style={{ color: "var(--card-ink)", animationDelay: "900ms" }}
              >
                and tucked a little piece of their heart inside these flowers.
              </h1>

              <button
                type="button"
                onClick={handleUnwrap}
                className="poetic-rise relative z-10 mt-8 inline-flex h-12 items-center justify-center rounded-full px-8 text-sm font-medium transition-opacity hover:opacity-90 active:scale-[0.98]"
                style={{
                  backgroundColor: "var(--card-button-bg)",
                  color: "var(--card-button-ink)",
                  animationDelay: "1300ms",
                }}
              >
                Unwrap your surprise
              </button>
            </div>
          ) : null}

          {/* Chapter 1: Ordered Bouquet Reveal */}
          {stage === "unwrapping" || stage === "bouquet" || stage === "exploding" ? (
            <div className="bouquet-reveal flex flex-col items-center text-center">
              <div className="relative flex w-full max-w-[300px] items-center justify-center py-2">
                {/* Soft drifting watercolor petals around the actual bouquet */}
                <span
                  aria-hidden="true"
                  className="petal-drift pointer-events-none absolute -left-4 top-20 z-20 block h-2.5 w-3.5 rounded-[70%_30%_70%_30%]"
                  style={
                    {
                      backgroundColor: "#F2C6CE",
                      "--drift-x": "-14px",
                      "--drift-rot": "-28deg",
                      "--drift-dur": "5s",
                      "--drift-delay": "0.2s",
                    } as CSSProperties
                  }
                />
                <span
                  aria-hidden="true"
                  className="petal-drift pointer-events-none absolute -right-4 top-24 z-20 block h-2 w-3 rounded-[70%_30%_70%_30%]"
                  style={
                    {
                      backgroundColor: "#F5DEB3",
                      "--drift-x": "16px",
                      "--drift-rot": "32deg",
                      "--drift-dur": "5.6s",
                      "--drift-delay": "0.9s",
                    } as CSSProperties
                  }
                />
                <span
                  aria-hidden="true"
                  className="petal-drift pointer-events-none absolute -left-2 bottom-16 z-20 block h-1.5 w-1.5 rounded-full"
                  style={
                    {
                      backgroundColor: "#D4AF37",
                      "--drift-x": "10px",
                      "--drift-rot": "0deg",
                      "--drift-dur": "4.4s",
                      "--drift-delay": "1.3s",
                    } as CSSProperties
                  }
                />
                <span
                  aria-hidden="true"
                  className="petal-drift pointer-events-none absolute -right-2 bottom-14 z-20 block h-1.5 w-1.5 rounded-full"
                  style={
                    {
                      backgroundColor: "#D4AF37",
                      "--drift-x": "-12px",
                      "--drift-rot": "0deg",
                      "--drift-dur": "4.8s",
                      "--drift-delay": "0.6s",
                    } as CSSProperties
                  }
                />

                <PixelBlossom
                  color="#F2A7B8"
                  centerColor="#F7DC6F"
                  size={22}
                  className="pointer-events-none absolute -left-3 top-6 z-20"
                />
                <PixelBlossom
                  color="#8FBCE0"
                  centerColor="#FFF5C0"
                  size={20}
                  className="pointer-events-none absolute -right-2 top-14 z-20"
                />
                <PixelSparkle
                  color="#D4AF37"
                  size={18}
                  className="pointer-events-none absolute -left-1 bottom-10 z-20"
                />
                <PixelBlossom
                  color="#F7DC6F"
                  centerColor="#A86C20"
                  size={20}
                  className="pointer-events-none absolute -right-3 bottom-6 z-20"
                />

                <button
                  type="button"
                  onClick={handleBouquetTap}
                  aria-label={`Tap the ${bouquetLabel} to open the love letter for ${card.recipientName}`}
                  className={`relative z-10 w-full overflow-hidden rounded-[28px] border-2 transition-transform active:scale-95 ${
                    stage === "exploding" ? "bouquet-pop" : "bouquet-sway"
                  }`}
                  style={{
                    backgroundColor: "var(--card-paper)",
                    borderColor: "var(--card-line)",
                    boxShadow: "0 18px 40px rgba(44, 44, 44, 0.14)",
                  }}
                >
                  <div className="relative aspect-[4/4.5] w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.bouquetImageUrl}
                      alt={`${bouquetLabel} ordered from ${BRAND.name}`}
                      className={
                        isPixelBouquet
                          ? "pixelated h-full w-full object-contain p-8"
                          : "h-full w-full object-cover"
                      }
                    />
                    {/* Subtle diagonal warm sunlit shimmer gliding across the bouquet */}
                    <span
                      aria-hidden="true"
                      className="bouquet-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-[linear-gradient(90deg,transparent,rgba(255,248,225,0.65),transparent)]"
                    />
                  </div>
                </button>
              </div>

              <span
                className="mt-4 rounded-full border px-3.5 py-1 text-xs font-medium"
                style={{
                  borderColor: "var(--card-line)",
                  color: "var(--card-accent)",
                  backgroundColor: "var(--card-paper)",
                }}
              >
                {bouquetLabel}
              </span>

              {card.occasionTitle ? (
                <p
                  className="mt-3 font-[family-name:var(--font-heading)] text-base italic"
                  style={{ color: "var(--card-accent)" }}
                >
                  {card.occasionTitle}
                </p>
              ) : null}

              <h1
                className="mt-1 text-balance font-[family-name:var(--font-heading)] text-3xl font-semibold leading-tight tracking-[-0.02em]"
                style={{ color: "var(--card-ink)" }}
              >
                For {card.recipientName}
              </h1>

              <p
                className="mt-2 max-w-[30ch] text-sm leading-relaxed"
                style={{ color: "var(--card-ink-muted)" }}
              >
                A bouquet, a sealed letter, and a song are waiting for you.
              </p>

              <button
                type="button"
                onClick={handleBouquetTap}
                className="mt-5 inline-flex h-12 items-center justify-center rounded-full px-7 text-sm font-medium transition-opacity hover:opacity-90 active:scale-[0.98]"
                style={{
                  backgroundColor: "var(--card-button-bg)",
                  color: "var(--card-button-ink)",
                }}
              >
                Tap the bouquet
              </button>
            </div>
          ) : null}

          {/* Chapter 2: Wax-Sealed Romantic Envelope */}
          {stage === "envelope" || stage === "opening" ? (
            <WaxEnvelope
              recipientName={card.recipientName}
              senderName={card.senderName}
              occasionTitle={card.occasionTitle}
              isOpening={stage === "opening"}
              onOpen={handleEnvelopeOpen}
            />
          ) : null}

          {/* Chapter 3: Unfolded Love Letter + Polaroid Memories (Adaptive Landscape Spread) */}
          {stage === "story" ? (
            <div className="space-y-10">
              <div
                className={`keepsake-enter grid gap-8 ${
                  card.photoUrls.length > 0
                    ? "md:grid-cols-[1.15fr_0.85fr] md:items-start md:gap-10"
                    : "mx-auto w-full max-w-[520px]"
                }`}
              >
                {/* Unfolded romantic stationery letter */}
                <article
                  className="relative rounded-2xl border p-6 sm:p-8"
                  style={{
                    backgroundColor: "var(--card-paper)",
                    borderColor: "var(--card-line)",
                    boxShadow: "0 18px 42px rgba(44, 44, 44, 0.1)",
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 rounded-xl border opacity-55"
                    style={{ borderColor: "var(--card-line)" }}
                  />

                  <div className="relative">
                    <div
                      className="flex items-start justify-between gap-4 border-b pb-5"
                      style={{ borderColor: "var(--card-line)" }}
                    >
                      <div>
                        {card.occasionTitle ? (
                          <p
                            className="font-[family-name:var(--font-heading)] text-sm italic"
                            style={{ color: "var(--card-accent)" }}
                          >
                            {card.occasionTitle}
                          </p>
                        ) : null}
                        <h1
                          className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-[-0.02em] sm:text-3xl"
                          style={{ color: "var(--card-ink)" }}
                        >
                          Dearest {card.recipientName},
                        </h1>
                      </div>

                      <div
                        aria-hidden="true"
                        className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full border border-dashed text-center opacity-85"
                        style={{
                          borderColor: "var(--card-accent)",
                          color: "var(--card-accent)",
                          transform: "rotate(8deg)",
                        }}
                      >
                        <span className="text-[7.5px] font-semibold uppercase leading-tight tracking-[0.08em]">
                          SA Fleur
                        </span>
                        <span className="text-[6.5px] font-medium uppercase leading-tight tracking-[0.08em]">
                          Boutique
                        </span>
                      </div>
                    </div>

                    <div
                      className="mt-6 space-y-4 font-[family-name:var(--font-heading)] text-[16.5px] leading-[1.82] sm:text-[17.5px]"
                      style={{ color: "var(--card-ink)" }}
                    >
                      {paragraphs.map((paragraph, index) => (
                        <p
                          key={index}
                          className="poetic-rise whitespace-pre-line"
                          style={{ animationDelay: `${Math.min(index * 140, 560)}ms` }}
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    <div
                      className="mt-8 flex items-end justify-between border-t pt-5"
                      style={{ borderColor: "var(--card-line)" }}
                    >
                      <div>
                        <p
                          className="text-xs uppercase tracking-[0.14em]"
                          style={{ color: "var(--card-ink-muted)" }}
                        >
                          Yours always
                        </p>
                        <p
                          className="mt-1 font-[family-name:var(--font-heading)] text-2xl italic"
                          style={{ color: "var(--card-ink)" }}
                        >
                          — {card.senderName}
                        </p>
                      </div>

                      <span
                        title={`Stamped ${monogram}`}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#a8841f] bg-[radial-gradient(circle_at_32%_28%,#f2d87f_0%,#d4af37_48%,#9f7b18_100%)] font-[family-name:var(--font-heading)] text-[11px] font-bold tracking-wider text-[#241c05] shadow-sm"
                      >
                        {monogram}
                      </span>
                    </div>
                  </div>
                </article>

                {/* Polaroid Memories Column */}
                {card.photoUrls.length > 0 ? (
                  <section
                    aria-label="Polaroid memories"
                    className="flex flex-col items-center justify-center gap-6 md:sticky md:top-10"
                  >
                    <div className="flex items-center gap-2">
                      <PixelBlossom color="#F2A7B8" centerColor="#F7DC6F" size={16} />
                      <h2
                        className="font-[family-name:var(--font-heading)] text-lg font-semibold italic"
                        style={{ color: "var(--card-ink)" }}
                      >
                        Little moments
                      </h2>
                      <PixelBlossom color="#F2A7B8" centerColor="#F7DC6F" size={16} />
                    </div>

                    <PolaroidStack
                      photoUrls={card.photoUrls}
                      captions={card.photoCaptions}
                      recipientName={card.recipientName}
                    />

                    <div
                      className="flex w-full max-w-[300px] items-center gap-3 rounded-xl border p-2.5"
                      style={{
                        backgroundColor: "var(--card-paper)",
                        borderColor: "var(--card-line)",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={card.bouquetImageUrl}
                        alt={bouquetLabel}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 text-left">
                        <p
                          className="truncate font-[family-name:var(--font-heading)] text-sm font-semibold"
                          style={{ color: "var(--card-ink)" }}
                        >
                          {bouquetLabel}
                        </p>
                        <p className="text-[11.5px]" style={{ color: "var(--card-ink-muted)" }}>
                          Paired by {BRAND.name}
                        </p>
                      </div>
                    </div>
                  </section>
                ) : null}
              </div>

              <CaptureMoment
                slug={card.slug}
                recipientName={card.recipientName}
                senderName={card.senderName}
                theme={card.theme}
                initialMomentUrl={card.momentPhotoUrl}
                initialMomentExpiresAt={card.momentExpiresAt}
                isDemo={isDemo}
              />

              <p
                className="poetic-rise mx-auto max-w-[34ch] text-center font-[family-name:var(--font-heading)] text-base italic leading-relaxed"
                style={{ color: "var(--card-ink-muted)", animationDelay: "500ms" }}
              >
                May you always remember how deeply you are loved.
              </p>
            </div>
          ) : null}
        </main>

        <footer className="mt-6 flex flex-col items-center gap-3 text-center text-xs">
          {stage === "story" ? (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-opacity hover:opacity-80"
              style={{
                borderColor: "var(--card-line)",
                color: "var(--card-ink)",
                backgroundColor: "var(--card-paper)",
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Replay story
            </button>
          ) : null}

          <div
            className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1"
            style={{ color: "var(--card-ink-muted)" }}
          >
            <a
              href={BRAND.shopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline hover:opacity-80"
              style={{ color: "var(--card-ink)" }}
            >
              {BRAND.name}
            </a>
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:opacity-80"
            >
              {BRAND.instagramHandle}
            </a>
            <a
              href={BRAND.messengerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:opacity-80"
            >
              Messenger
            </a>
            <Link href="/privacy" className="underline hover:opacity-80">
              Privacy
            </Link>
          </div>
        </footer>
      </div>

      {card.spotifyUrl ? (
        <SpotifyMusicDisc
          ref={musicDiscRef}
          spotifyUrl={card.spotifyUrl}
          trackMeta={spotifyMeta}
          visible
          autoPlayOnLoad
        />
      ) : null}
    </div>
  );
}
