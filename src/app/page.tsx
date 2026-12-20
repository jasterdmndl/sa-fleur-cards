import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BOUQUET_PRESETS, BRAND, DEMO_CARD_SLUG } from "@/config/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { PixelBlossom, PixelSparkle } from "@/components/pixel-flowers";

const STEPS = [
  {
    number: "01",
    title: "Order your bouquet",
    description:
      "Send us your chosen bouquet on Messenger along with your note, up to 3 polaroid photos, and a Spotify song link.",
  },
  {
    number: "02",
    title: "We attach your QR tag",
    description:
      "Each bouquet includes a printed SA Fleur QR tag that opens straight to your exact bouquet on any phone camera.",
  },
  {
    number: "03",
    title: "Tap, burst & play",
    description:
      "Your recipient taps the bouquet on screen to burst pixelated petals, flip through your photos, and spin the song.",
  },
] as const;

export default function HomePage() {
  const showcaseBouquet = BOUQUET_PRESETS[0];

  return (
    <div className="botanical-layer min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--bg)]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-[family-name:var(--font-heading)] text-lg font-bold tracking-tight text-[var(--ink)] sm:text-xl"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND.assets.logo}
              alt=""
              className="h-7 w-7 rounded-full border border-[var(--line)] object-cover"
            />
            <span>{BRAND.shortName}</span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-3.5 sm:gap-6">
            <Link
              href={`/c/${DEMO_CARD_SLUG}`}
              className="text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              Demo
            </Link>
            <a
              href={BRAND.shopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] sm:inline"
            >
              Shop
            </a>
            <Link
              href="/admin"
              className="text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              Admin
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="relative z-10">
        <section className="hero-champagne/80 border-b border-[var(--line)]">
          <div className="mx-auto grid max-w-5xl items-center gap-10 px-5 py-12 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="text-center lg:text-left">
              <h1 className="mx-auto max-w-[14ch] text-balance font-[family-name:var(--font-heading)] text-[2.4rem] font-semibold leading-[1.06] tracking-[-0.025em] text-[var(--ink)] sm:text-5xl lg:mx-0 lg:text-[3.5rem]">
                Tap the bouquet, keep the memory.
              </h1>
              <p className="mx-auto mt-4 max-w-[40ch] text-[15px] leading-relaxed text-[var(--ink-muted)] sm:text-base lg:mx-0">
                Handcrafted {BRAND.name} bouquets paired with a mobile QR card—opening to the exact
                bouquet they ordered, your note, polaroids, and a spinning Spotify disc.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Link
                  href={`/c/${DEMO_CARD_SLUG}`}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-6 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
                >
                  Try the live demo
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </Link>
                <a
                  href={BRAND.messengerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] px-6 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
                >
                  Order on Messenger
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <Link
                href={`/c/${DEMO_CARD_SLUG}`}
                aria-label={`Open the interactive ${showcaseBouquet.name} demo`}
                className="group relative w-full max-w-[290px] overflow-hidden rounded-[28px] border-2 border-[#e2d4b8] bg-[#fffdf9] transition-transform duration-300 ease-out hover:-translate-y-1"
              >
                <PixelBlossom
                  color="#F2A7B8"
                  centerColor="#F7DC6F"
                  size={20}
                  className="pointer-events-none absolute left-3 top-3 z-10"
                />
                <PixelSparkle
                  color="#D4AF37"
                  size={16}
                  className="pointer-events-none absolute right-3 top-3 z-10"
                />
                <div className="aspect-[4/4.5] w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={showcaseBouquet.imageUrl}
                    alt={showcaseBouquet.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-[#e8dcc4] px-4 py-3 text-xs text-[#2c2c2c]">
                  <span className="font-[family-name:var(--font-heading)] text-sm font-semibold">
                    {showcaseBouquet.name}
                  </span>
                  <span className="font-medium text-[#8a6d14]">Tap demo →</span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-3xl">
                Handcrafted bouquets
              </h2>
              <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
                Real fuzzy wire arrangements from {BRAND.name} in {BRAND.location}.
              </p>
            </div>
            <a
              href={BRAND.shopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--gold-ink)] underline"
            >
              Browse full shop
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
            {BRAND.assets.gallery.map((item) => (
              <figure
                key={item.src}
                className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.alt}
                  className="aspect-[4/5] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  loading="lazy"
                />
              </figure>
            ))}
          </div>
        </section>

        <section className="border-t border-[var(--line)] bg-[var(--surface)]/75">
          <div className="mx-auto max-w-5xl px-5 py-14 sm:px-6 sm:py-20">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-3xl">
              How it works
            </h2>

            <ol className="mt-10 grid gap-8 border-t border-[var(--line)] pt-8 md:grid-cols-3">
              {STEPS.map((step) => (
                <li key={step.number} className="space-y-2.5">
                  <span className="tabular-nums text-xs font-semibold tracking-wider text-[var(--gold-ink)]">
                    {step.number}
                  </span>
                  <h3 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[var(--ink)]">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[var(--line)] bg-[var(--surface-muted)]/95">
        <div className="mx-auto grid max-w-5xl gap-8 px-5 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
          <div>
            <p className="font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--ink)]">
              {BRAND.shortName}
            </p>
            <p className="mt-2 max-w-[30ch] text-sm leading-relaxed text-[var(--ink-muted)]">
              {BRAND.tagline}
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <p className="font-semibold text-[var(--ink)]">Explore</p>
            <ul className="space-y-1.5 text-[var(--ink-muted)]">
              <li>
                <a
                  href={BRAND.shopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--ink)] hover:underline"
                >
                  Main boutique shop
                </a>
              </li>
              <li>
                <Link href={`/c/${DEMO_CARD_SLUG}`} className="hover:text-[var(--ink)] hover:underline">
                  Interactive demo card
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[var(--ink)] hover:underline">
                  Privacy policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-sm">
            <p className="font-semibold text-[var(--ink)]">Connect</p>
            <ul className="space-y-1.5 text-[var(--ink-muted)]">
              <li>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--ink)] hover:underline"
                >
                  Instagram ({BRAND.instagramHandle})
                </a>
              </li>
              <li>
                <a
                  href={BRAND.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--ink)] hover:underline"
                >
                  Facebook Page
                </a>
              </li>
              <li>
                <a href={BRAND.phoneHref} className="hover:text-[var(--ink)] hover:underline">
                  {BRAND.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[var(--line)]">
          <div className="mx-auto flex max-w-5xl flex-col gap-2 px-5 py-4 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</span>
            <span>{BRAND.location}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
