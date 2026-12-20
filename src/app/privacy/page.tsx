import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BRAND } from "@/config/brand";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = {
  title: `Privacy Policy | ${BRAND.name}`,
  description:
    "How SA Fleur Boutique Digital Flower Cards collects, stores, and protects personal messages and optional photos under the Philippine Data Privacy Act (RA 10173).",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-[var(--bg)]">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="font-[family-name:var(--font-heading)] text-xl font-bold tracking-tight text-[var(--ink)]"
          >
            {BRAND.shortName}
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Home
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-[var(--ink-muted)]">
          Effective date: December 19, 2026
        </p>

        <div className="mt-10 max-w-[68ch] space-y-8 text-[15px] leading-relaxed text-[var(--ink)]">
          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold">
              Commitment to Privacy
            </h2>
            <p className="mt-2 text-[var(--ink-muted)]">
              {BRAND.name} respects your privacy in accordance with the Philippine Data Privacy Act
              of 2012 (Republic Act No. 10173). This companion app hosts digital flower cards linked
              to bouquet QR codes.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold">
              Information We Store
            </h2>
            <p className="mt-2 text-[var(--ink-muted)]">
              When a buyer requests a digital flower card, we only store the content provided for
              that bouquet: recipient name (or nickname), sender name (or nickname), personal
              message, optional photos (up to 3), an optional Spotify link, and a simple anonymous
              view count for the card.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold">
              Unlisted Links & Search Privacy
            </h2>
            <p className="mt-2 text-[var(--ink-muted)]">
              Every live card uses a randomly generated unlisted URL and carries a{" "}
              <code className="rounded bg-[var(--surface-muted)] px-1.5 py-0.5 text-sm">
                noindex
              </code>{" "}
              meta tag so search engines do not index personal notes. Anyone who scans the QR code
              or holds the exact link can view the card, so avoid placing sensitive information such
              as home addresses, passwords, or government IDs in a bouquet note.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold">
              Cookies & Third-Party Embeds
            </h2>
            <p className="mt-2 text-[var(--ink-muted)]">
              This site uses zero third-party advertising trackers or analytics SDKs. Only essential
              storage is used: a local light/dark theme preference and an HTTP-only session cookie
              exclusively for the store administrator. When a card includes a Spotify song, loading
              the official Spotify player and oEmbed cover art connects directly to Spotify under
              Spotify&apos;s privacy policy.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold">
              Optional Photobooth & 14-Day Auto-Delete
            </h2>
            <p className="mt-2 text-[var(--ink-muted)]">
              Recipients may optionally open the &ldquo;Capture the moment&rdquo; photobooth to take
              a photo with their bouquet. Camera access is requested only after tapping to open the
              photobooth. Instant downloads stay on the user&apos;s device. If a viewer chooses to
              save the photo to their bouquet card link, it is automatically deleted from storage
              after 14 days.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold">
              Correction & Removal Requests
            </h2>
            <p className="mt-2 text-[var(--ink-muted)]">
              Senders and recipients may request edits or permanent deletion of a digital flower card
              and its uploaded photo at any time by messaging{" "}
              <a
                href={BRAND.messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--gold-ink)] underline"
              >
                {BRAND.name} on Messenger
              </a>{" "}
              or contacting{" "}
              <a href={BRAND.phoneHref} className="font-medium text-[var(--gold-ink)] underline">
                {BRAND.phone}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
