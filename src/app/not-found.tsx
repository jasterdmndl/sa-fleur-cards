import Link from "next/link";
import { BRAND } from "@/config/brand";

export default function NotFound() {
  return (
    <main className="hero-champagne flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-8 text-center">
        <p className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[var(--ink)]">
          {BRAND.shortName}
        </p>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight text-[var(--ink)]">
          Card not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
          This bouquet card link may be incomplete or was removed. Double-check the QR code or
          reach out to us on Messenger.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--ink)] px-6 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            Go home
          </Link>
          <a
            href={BRAND.messengerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--line)] px-6 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
          >
            Message us
          </a>
        </div>
      </div>
    </main>
  );
}
