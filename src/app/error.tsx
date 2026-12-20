"use client";

import Link from "next/link";
import { BRAND } from "@/config/brand";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="hero-champagne flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-8 text-center">
        <p className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[var(--ink)]">
          {BRAND.shortName}
        </p>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-semibold text-[var(--ink)]">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
          We could not open this page right now. Try again in a moment or head back home.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--ink)] px-6 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--line)] px-6 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
          >
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
