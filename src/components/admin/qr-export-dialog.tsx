"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";
import { BRAND } from "@/config/brand";
import type { FlowerCard } from "@/modules/cards/domain/types";
import { getCoupleMonogram } from "@/modules/cards/domain/monogram";
import {
  QR_TAG_THEME_LIST,
  renderCustomQrToCanvas,
  type QrExportMode,
  type QrPatternStyle,
  type QrSealColor,
  type QrSealContent,
  type QrTagTheme,
} from "./custom-qr-renderer";

interface QrExportDialogProps {
  card: FlowerCard;
  cardUrl: string;
  onClose: () => void;
}

const MODE_OPTIONS: ReadonlyArray<{ id: QrExportMode; label: string }> = [
  { id: "envelope", label: "Envelope" },
  { id: "branded", label: "Tag" },
  { id: "raw", label: "Raw QR" },
];

const PATTERN_OPTIONS: ReadonlyArray<{ id: QrPatternStyle; label: string }> = [
  { id: "dots", label: "Soft dots" },
  { id: "rounded", label: "Rounded" },
  { id: "classic", label: "Classic" },
];

const SEAL_CONTENT_OPTIONS: ReadonlyArray<{ id: QrSealContent; label: string }> = [
  { id: "monogram", label: "Auto" },
  { id: "custom", label: "Custom" },
  { id: "logo", label: "Logo" },
  { id: "none", label: "None" },
];

const SEAL_COLOR_OPTIONS: ReadonlyArray<{
  id: QrSealColor;
  label: string;
  swatch: string;
}> = [
  { id: "gold", label: "Gold", swatch: "#D4AF37" },
  { id: "rose", label: "Rose", swatch: "#C47684" },
  { id: "espresso", label: "Espresso", swatch: "#2F2722" },
];

const CTA_PRESETS = [
  "Scan for your surprise",
  "Scan me",
  "Scan to play our song",
] as const;

export function QrExportDialog({ card, cardUrl, onClose }: QrExportDialogProps) {
  const [mode, setMode] = useState<QrExportMode>("envelope");
  const [pattern, setPattern] = useState<QrPatternStyle>("dots");
  const [theme, setTheme] = useState<QrTagTheme>(card.theme);
  const [sealContent, setSealContent] = useState<QrSealContent>("monogram");
  const [customSealText, setCustomSealText] = useState("");
  const [sealColor, setSealColor] = useState<QrSealColor>("gold");
  const [ctaText, setCtaText] = useState("Scan for your surprise");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  const monogram = getCoupleMonogram(card.senderName, card.recipientName);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;

    async function renderQr() {
      setRenderError(null);
      try {
        const output = document.createElement("canvas");
        await renderCustomQrToCanvas(output, {
          url: cardUrl,
          mode,
          pattern,
          theme,
          sealContent,
          customSealText,
          sealColor,
          ctaText,
          recipientName: card.recipientName,
          monogram,
          logoUrl: BRAND.logoUrl,
        });

        if (active) {
          setPreviewUrl(output.toDataURL("image/png"));
        }
      } catch {
        if (active) {
          setRenderError("Could not generate the QR image. Try closing and reopening.");
        }
      }
    }

    renderQr();
    return () => {
      active = false;
    };
  }, [
    card.recipientName,
    cardUrl,
    ctaText,
    customSealText,
    mode,
    monogram,
    pattern,
    sealColor,
    sealContent,
    theme,
  ]);

  function handleDownload() {
    if (!previewUrl) return;
    const safeSlug = card.slug.replace(/[^a-z0-9-]/gi, "");
    const suffix =
      mode === "raw" ? `raw-${pattern}` : `${mode}-${theme}-${pattern}`;
    const link = document.createElement("a");
    link.href = previewUrl;
    link.download = `sa-fleur-${safeSlug}-${suffix}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(cardUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setRenderError("Copy failed. Highlight and copy the URL below manually.");
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="qr-dialog-title"
              className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[var(--ink)]"
            >
              Export QR for {card.recipientName}
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Envelope mode exports as a transparent PNG for stickers or bouquet tags.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR export dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,268px)]">
          {/* Left: Live preview + URL + Download */}
          <div className="flex flex-col">
            <div className="flex min-h-[320px] flex-1 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface-muted)] p-4">
              {renderError ? (
                <p className="text-center text-sm text-[var(--danger)]">{renderError}</p>
              ) : previewUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={previewUrl}
                  alt={`QR preview for ${card.recipientName}`}
                  className="max-h-[360px] w-auto rounded-lg"
                />
              ) : (
                <p className="text-sm text-[var(--ink-muted)]">Generating QR PNG...</p>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2">
              <code className="min-w-0 flex-1 truncate text-xs text-[var(--ink-muted)]">
                {cardUrl}
              </code>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!previewUrl}
              className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Download {mode === "envelope" ? "envelope QR" : mode === "branded" ? "branded tag" : "raw QR"} PNG
            </button>
          </div>

          {/* Right: Customization Controls */}
          <div className="space-y-4">
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium text-[var(--ink)]">Style</legend>
              <div className="grid grid-cols-3 gap-1 rounded-full border border-[var(--line)] bg-[var(--surface-muted)] p-1">
                {MODE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setMode(option.id)}
                    className={`h-8 rounded-full text-xs font-medium transition-colors ${
                      mode === option.id
                        ? "bg-[var(--bg)] text-[var(--ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>

            {mode !== "raw" ? (
              <fieldset className="space-y-1.5">
                <legend className="text-xs font-medium text-[var(--ink)]">Bouquet theme</legend>
                <div className="grid grid-cols-2 gap-1.5">
                  {QR_TAG_THEME_LIST.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setTheme(option.id)}
                      aria-pressed={theme === option.id}
                      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors ${
                        theme === option.id
                          ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                          : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-muted)]"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                        style={{ backgroundColor: option.swatch }}
                        aria-hidden="true"
                      />
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium text-[var(--ink)]">QR dots</legend>
              <div className="grid grid-cols-3 gap-1.5">
                {PATTERN_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPattern(option.id)}
                    aria-pressed={pattern === option.id}
                    className={`h-9 rounded-lg border px-2 text-xs font-medium transition-colors ${
                      pattern === option.id
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                        : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium text-[var(--ink)]">Wax seal</legend>
              <div className="grid grid-cols-4 gap-1.5">
                {SEAL_CONTENT_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSealContent(option.id)}
                    aria-pressed={sealContent === option.id}
                    className={`h-8 rounded-lg border px-1.5 text-[11px] font-medium transition-colors ${
                      sealContent === option.id
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                        : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {sealContent === "custom" ? (
                <input
                  type="text"
                  maxLength={5}
                  value={customSealText}
                  onChange={(event) => setCustomSealText(event.target.value)}
                  placeholder={`e.g. 14 or ${monogram}`}
                  aria-label="Custom wax seal text"
                  className="h-9 w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
                />
              ) : null}

              {sealContent !== "none" ? (
                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  {SEAL_COLOR_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSealColor(option.id)}
                      aria-pressed={sealColor === option.id}
                      className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                        sealColor === option.id
                          ? "border-[var(--ink)] bg-[var(--surface-muted)] text-[var(--ink)]"
                          : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                        style={{ backgroundColor: option.swatch }}
                        aria-hidden="true"
                      />
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </fieldset>

            {mode !== "raw" ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="qr-cta-input"
                  className="block text-xs font-medium text-[var(--ink)]"
                >
                  Caption line
                </label>
                <input
                  id="qr-cta-input"
                  type="text"
                  maxLength={36}
                  value={ctaText}
                  onChange={(event) => setCtaText(event.target.value)}
                  placeholder="Scan for your surprise"
                  className="h-9 w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
                />
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {CTA_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCtaText(preset)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                        ctaText === preset
                          ? "border-[var(--ink)] bg-[var(--surface-muted)] font-medium text-[var(--ink)]"
                          : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
