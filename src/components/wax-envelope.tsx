"use client";

import { getCoupleMonogram } from "@/modules/cards/domain/monogram";

interface WaxEnvelopeProps {
  recipientName: string;
  senderName: string;
  occasionTitle: string | null;
  isOpening: boolean;
  onOpen: () => void;
}

export function WaxEnvelope({
  recipientName,
  senderName,
  occasionTitle,
  isOpening,
  onOpen,
}: WaxEnvelopeProps) {
  const monogram = getCoupleMonogram(senderName, recipientName);

  return (
    <div className="keepsake-enter flex flex-col items-center text-center">
      {occasionTitle ? (
        <p
          className="mb-3 font-[family-name:var(--font-heading)] text-base italic"
          style={{ color: "var(--card-accent)" }}
        >
          {occasionTitle}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onOpen}
        aria-label={`Break the gold wax seal to unfold the letter for ${recipientName}`}
        className="envelope-perspective group relative w-full max-w-[350px] text-left focus-visible:outline-offset-4"
      >
        <div
          className="relative overflow-hidden rounded-2xl border-2 px-6 pb-8 pt-24 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 sm:px-7 sm:pt-28"
          style={{
            backgroundColor: "var(--card-paper)",
            borderColor: "var(--card-line)",
            boxShadow: "0 20px 44px rgba(44, 44, 44, 0.14)",
          }}
        >
          {/* Envelope top flap */}
          <div
            aria-hidden="true"
            className={`envelope-flap pointer-events-none absolute inset-x-0 top-0 z-10 h-28 sm:h-32 ${
              isOpening ? "envelope-flap-open" : ""
            }`}
          >
            <svg
              viewBox="0 0 360 130"
              preserveAspectRatio="none"
              className="h-full w-full drop-shadow-[0_4px_10px_rgba(44,44,44,0.08)]"
            >
              <polygon
                points="0,0 360,0 180,122"
                fill="var(--card-subtle-bg)"
                stroke="var(--card-line)"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Vintage circular boutique stamp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-4 z-20 flex h-14 w-14 flex-col items-center justify-center rounded-full border border-dashed text-center opacity-85"
            style={{
              borderColor: "var(--card-accent)",
              color: "var(--card-accent)",
              transform: "rotate(10deg)",
            }}
          >
            <span className="text-[7.5px] font-semibold uppercase leading-tight tracking-[0.08em]">
              SA Fleur
            </span>
            <span className="text-[6.5px] font-medium uppercase leading-tight tracking-[0.08em]">
              Boutique
            </span>
          </div>

          {/* Metallic gold wax seal with couple monogram */}
          <span
            aria-hidden="true"
            className={`absolute left-1/2 top-[76px] z-30 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#a8841f] bg-[radial-gradient(circle_at_32%_28%,#f2d87f_0%,#d4af37_46%,#9f7b18_100%)] text-[#241c05] shadow-[0_8px_18px_rgba(115,85,12,0.38)] transition-all duration-500 sm:top-[88px] ${
              isOpening ? "scale-75 opacity-0" : "seal-breathe"
            }`}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#8e6d12]/60 font-[family-name:var(--font-heading)] text-xs font-bold tracking-wider">
              {monogram}
            </span>
          </span>

          {/* Addressed stationery details */}
          <div className="relative z-0 mt-10 border-t pt-6 text-center" style={{ borderColor: "var(--card-line)" }}>
            <h1
              className="font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-[-0.02em]"
              style={{ color: "var(--card-ink)" }}
            >
              For {recipientName}
            </h1>
            <p className="mt-2 font-[family-name:var(--font-heading)] text-sm italic" style={{ color: "var(--card-ink-muted)" }}>
              With love, {senderName}
            </p>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={onOpen}
        className="mt-6 inline-flex h-12 items-center justify-center rounded-full px-7 text-sm font-medium transition-opacity hover:opacity-90 active:scale-[0.98]"
        style={{
          backgroundColor: "var(--card-button-bg)",
          color: "var(--card-button-ink)",
        }}
      >
        {isOpening ? "Unfolding letter..." : "Break the seal to read"}
      </button>
    </div>
  );
}
