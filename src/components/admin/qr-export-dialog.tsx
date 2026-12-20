"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, X } from "lucide-react";
import { BRAND } from "@/config/brand";
import type { FlowerCard } from "@/modules/cards/domain/types";

interface QrExportDialogProps {
  card: FlowerCard;
  cardUrl: string;
  onClose: () => void;
}

type ExportMode = "branded" | "raw";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function QrExportDialog({ card, cardUrl, onClose }: QrExportDialogProps) {
  const [mode, setMode] = useState<ExportMode>("branded");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
        if (typeof document !== "undefined" && document.fonts?.ready) {
          await document.fonts.ready;
        }

        const qrCanvas = document.createElement("canvas");
        await QRCode.toCanvas(qrCanvas, cardUrl, {
          width: mode === "raw" ? 1000 : 620,
          margin: mode === "raw" ? 4 : 2,
          errorCorrectionLevel: "H",
          color: {
            dark: "#2C2C2C",
            light: mode === "raw" ? "#FFFFFF" : "#FFFDF9",
          },
        });

        const output = canvasRef.current ?? document.createElement("canvas");
        if (mode === "raw") {
          output.width = 1000;
          output.height = 1000;
          const ctx = output.getContext("2d");
          if (!ctx) throw new Error("Canvas context unavailable.");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, 1000, 1000);
          ctx.drawImage(qrCanvas, 0, 0, 1000, 1000);
        } else {
          const width = 1000;
          const height = 1240;
          output.width = width;
          output.height = height;
          const ctx = output.getContext("2d");
          if (!ctx) throw new Error("Canvas context unavailable.");

          // Warm cream stationery background matching SA Fleur Boutique
          ctx.fillStyle = "#FDF8F0";
          ctx.fillRect(0, 0, width, height);

          // Outer & inner hairline borders
          ctx.strokeStyle = "#D4AF37";
          ctx.lineWidth = 4;
          drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 36);
          ctx.stroke();

          ctx.strokeStyle = "#E2D4B8";
          ctx.lineWidth = 2;
          drawRoundedRect(ctx, 68, 68, width - 136, height - 136, 26);
          ctx.stroke();

          // Brand heading
          ctx.fillStyle = "#2C2C2C";
          ctx.textAlign = "center";
          ctx.font = '700 62px "Playfair Display", Georgia, serif';
          ctx.fillText(BRAND.shortName, width / 2, 185);

          ctx.fillStyle = "#8A6D14";
          ctx.font = '500 24px "Inter", system-ui, sans-serif';
          ctx.fillText("BOUQUET NOTE & SONG", width / 2, 232);

          // Crisp QR card frame
          const qrSize = 620;
          const qrX = (width - qrSize) / 2;
          const qrY = 290;
          ctx.fillStyle = "#FFFDF9";
          ctx.strokeStyle = "#E2D4B8";
          ctx.lineWidth = 3;
          drawRoundedRect(ctx, qrX - 24, qrY - 24, qrSize + 48, qrSize + 48, 28);
          ctx.fill();
          ctx.stroke();

          ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

          // Footer label
          ctx.fillStyle = "#2C2C2C";
          ctx.font = '600 44px "Playfair Display", Georgia, serif';
          ctx.fillText("Scan me", width / 2, 1020);

          const recipient =
            card.recipientName.length > 26
              ? `${card.recipientName.slice(0, 25)}…`
              : card.recipientName;
          ctx.fillStyle = "#5A534A";
          ctx.font = '500 28px "Inter", system-ui, sans-serif';
          ctx.fillText(`For ${recipient}`, width / 2, 1076);

          ctx.fillStyle = "#8A6D14";
          ctx.font = '500 22px "Inter", system-ui, sans-serif';
          ctx.fillText(BRAND.instagramHandle, width / 2, 1136);
        }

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
  }, [card.recipientName, cardUrl, mode]);

  function handleDownload() {
    if (!previewUrl) return;
    const safeSlug = card.slug.replace(/[^a-z0-9-]/gi, "");
    const suffix = mode === "branded" ? "tag" : "qr";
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
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="qr-dialog-title"
              className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[var(--ink)]"
            >
              Export QR for {card.recipientName}
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Ready to print or send straight to the bouquet maker.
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

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-[var(--line)] bg-[var(--surface-muted)] p-1">
          <button
            type="button"
            onClick={() => setMode("branded")}
            className={`h-9 rounded-full text-xs font-medium transition-colors ${
              mode === "branded"
                ? "bg-[var(--bg)] text-[var(--ink)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            Branded tag
          </button>
          <button
            type="button"
            onClick={() => setMode("raw")}
            className={`h-9 rounded-full text-xs font-medium transition-colors ${
              mode === "raw"
                ? "bg-[var(--bg)] text-[var(--ink)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            Raw QR only
          </button>
        </div>

        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

        <div className="mt-5 flex min-h-[280px] items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface-muted)] p-4">
          {renderError ? (
            <p className="text-center text-sm text-[var(--danger)]">{renderError}</p>
          ) : previewUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={previewUrl}
              alt={`${mode === "branded" ? "Branded QR tag" : "Raw QR code"} for ${card.recipientName}`}
              className="max-h-[340px] w-auto rounded-lg"
            />
          ) : (
            <p className="text-sm text-[var(--ink-muted)]">Generating QR PNG...</p>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2">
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
          className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Download {mode === "branded" ? "branded tag" : "raw QR"} PNG
        </button>
      </div>
    </div>
  );
}
