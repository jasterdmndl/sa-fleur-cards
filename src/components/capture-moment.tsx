"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  Camera,
  Check,
  Download,
  RefreshCw,
  RotateCcw,
  Save,
  Upload,
  X,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import type { CardTheme } from "@/modules/cards/domain/types";
import { getCoupleMonogram } from "@/modules/cards/domain/monogram";

interface CaptureMomentProps {
  slug: string;
  recipientName: string;
  senderName: string;
  theme: CardTheme;
  initialMomentUrl: string | null;
  initialMomentExpiresAt: number | null;
  isDemo?: boolean;
}

type BoothMode = "strip" | "polaroid";
type BoothTheme = "cream" | "noir";
type PhotoTone = "original" | "warm" | "bw";

interface StripPalette {
  label: string;
  swatch: string;
  bg: string;
  border: string;
  ink: string;
  muted: string;
  accent: string;
  frameBg: string;
}

const STRIP_PALETTES: Record<BoothTheme, StripPalette> = {
  cream: {
    label: "Cream",
    swatch: "#F3E6D0",
    bg: "#FFFDF9",
    border: "#E2D4B8",
    ink: "#2C2C2C",
    muted: "#6B6153",
    accent: "#8A6D14",
    frameBg: "#F3EADB",
  },
  noir: {
    label: "Noir",
    swatch: "#221E1B",
    bg: "#1E1A17",
    border: "#3B332B",
    ink: "#F5EFE6",
    muted: "#C2B6A6",
    accent: "#DFBE5A",
    frameBg: "#29231E",
  },
};

const BOOTH_THEME_OPTIONS: BoothTheme[] = ["cream", "noir"];

const PHOTO_TONES: Record<PhotoTone, { label: string; cssFilter: string }> = {
  original: { label: "Original", cssFilter: "none" },
  warm: {
    label: "Warm Film",
    cssFilter: "sepia(0.18) contrast(1.06) saturate(1.12) brightness(1.03)",
  },
  bw: {
    label: "B&W Vintage",
    cssFilter: "grayscale(1) contrast(1.12) brightness(1.02)",
  },
};

const PHOTO_TONE_OPTIONS: PhotoTone[] = ["original", "warm", "bw"];

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load captured photo."));
    img.src = src;
  });
}

async function composePhotoboothPng(options: {
  shots: string[];
  mode: BoothMode;
  theme: BoothTheme;
  tone: PhotoTone;
  recipientName: string;
  monogram: string;
}): Promise<{ dataUrl: string; blob: Blob }> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const palette = STRIP_PALETTES[options.theme];
  const photoFilter = PHOTO_TONES[options.tone].cssFilter;
  const canvas = document.createElement("canvas");
  const dateLabel = new Intl.DateTimeFormat("en-PH", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  if (options.mode === "polaroid") {
    canvas.width = 900;
    canvas.height = 1120;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable.");

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, 900, 1120);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 860, 1080);

    ctx.fillStyle = palette.frameBg;
    ctx.fillRect(58, 62, 784, 790);

    const img = await loadImage(options.shots[0]);
    ctx.save();
    ctx.filter = photoFilter;
    drawCoverImage(ctx, img, 58, 62, 784, 790);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.fillStyle = palette.ink;
    ctx.font = 'italic 600 44px "Playfair Display", Georgia, serif';
    ctx.fillText(`For ${options.recipientName}`, 450, 932);

    ctx.fillStyle = palette.accent;
    ctx.font = '600 22px "Inter", system-ui, sans-serif';
    ctx.fillText(`${BRAND.name.toUpperCase()}  ·  ${options.monogram}`, 450, 986);

    ctx.fillStyle = palette.muted;
    ctx.font = '500 20px "Inter", system-ui, sans-serif';
    ctx.fillText(`${dateLabel}  ·  ${BRAND.instagramHandle}`, 450, 1030);
  } else {
    canvas.width = 720;
    canvas.height = 1760;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable.");

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, 720, 1760);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 684, 1724);

    ctx.textAlign = "center";
    ctx.fillStyle = palette.ink;
    ctx.font = '700 46px "Playfair Display", Georgia, serif';
    ctx.fillText(BRAND.shortName, 360, 94);

    ctx.fillStyle = palette.accent;
    ctx.font = '500 18px "Inter", system-ui, sans-serif';
    ctx.fillText(`BOUTIQUE PHOTOBOOTH  ·  ${options.monogram}`, 360, 130);

    const frameX = 48;
    const frameW = 624;
    const frameH = 468;
    const gap = 28;
    let y = 166;

    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = palette.frameBg;
      ctx.fillRect(frameX, y, frameW, frameH);
      const src = options.shots[i];
      if (src) {
        const img = await loadImage(src);
        ctx.save();
        ctx.filter = photoFilter;
        drawCoverImage(ctx, img, frameX, y, frameW, frameH);
        ctx.restore();
      }
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(frameX, y, frameW, frameH);
      y += frameH + gap;
    }

    ctx.fillStyle = palette.ink;
    ctx.font = 'italic 600 32px "Playfair Display", Georgia, serif';
    ctx.fillText(`For ${options.recipientName}`, 360, 1666);

    ctx.fillStyle = palette.muted;
    ctx.font = '500 18px "Inter", system-ui, sans-serif';
    ctx.fillText(`${dateLabel}  ·  ${BRAND.instagramHandle}`, 360, 1708);
  }

  const dataUrl = canvas.toDataURL("image/png");
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("Could not encode PNG."))),
      "image/png"
    );
  });

  return { dataUrl, blob };
}

function getDaysRemaining(expiresAt: number | null): number | null {
  if (!expiresAt) return null;
  const diff = expiresAt - Date.now();
  if (diff <= 0) return null;
  return Math.max(1, Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

export function CaptureMoment({
  slug,
  recipientName,
  senderName,
  theme,
  initialMomentUrl,
  initialMomentExpiresAt,
  isDemo = false,
}: CaptureMomentProps) {
  const [savedUrl, setSavedUrl] = useState<string | null>(initialMomentUrl);
  const [savedExpiresAt, setSavedExpiresAt] = useState<number | null>(
    initialMomentExpiresAt
  );
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<BoothMode>("strip");
  const [boothTheme, setBoothTheme] = useState<BoothTheme>(
    theme === "noir" ? "noir" : "cream"
  );
  const [photoTone, setPhotoTone] = useState<PhotoTone>("original");
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [shots, setShots] = useState<(string | null)[]>([null, null, null]);
  const [retakeSlot, setRetakeSlot] = useState<number | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const busyRef = useRef(false);
  const runIdRef = useRef(0);

  const monogram = getCoupleMonogram(senderName, recipientName);
  const requiredShots = mode === "polaroid" ? 1 : 3;
  const filledCount = shots.slice(0, requiredShots).filter(Boolean).length;
  const isPreviewReady = filledCount === requiredShots && Boolean(previewDataUrl);
  const daysLeft = getDaysRemaining(savedExpiresAt);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(
        "Live camera isn't available in this browser. Use the Upload button below instead."
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1080 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraReady(true);
    } catch {
      setCameraError(
        "Camera permission was blocked. Allow camera access or use the Upload button below."
      );
    }
  }, [facingMode, stopCamera]);

  useEffect(() => {
    if (open && !isPreviewReady) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      runIdRef.current += 1;
      stopCamera();
    };
  }, [open, isPreviewReady, startCamera, stopCamera]);

  useEffect(() => {
    const complete = shots.slice(0, requiredShots).every(Boolean);
    if (!complete) {
      setPreviewDataUrl(null);
      setPreviewBlob(null);
      return;
    }

    let cancelled = false;
    composePhotoboothPng({
      shots: shots.slice(0, requiredShots) as string[],
      mode,
      theme: boothTheme,
      tone: photoTone,
      recipientName,
      monogram,
    })
      .then((result) => {
        if (cancelled) return;
        setPreviewDataUrl(result.dataUrl);
        setPreviewBlob(result.blob);
      })
      .catch(() => {
        if (!cancelled) {
          setStatusError("Could not render the photobooth frame. Please retake.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [shots, requiredShots, mode, boothTheme, photoTone, recipientName, monogram]);

  function captureVideoFrame(): string | null {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    if (facingMode === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.9);
  }

  async function runCountdownCapture() {
    if (busyRef.current || !cameraReady) return;
    const runId = ++runIdRef.current;
    busyRef.current = true;
    setStatusError(null);
    setSavedSuccess(false);

    const targetSlots: number[] =
      retakeSlot !== null
        ? [retakeSlot]
        : Array.from({ length: requiredShots }, (_, idx) => idx).filter(
            (idx) => !shots[idx]
          );

    const updated = [...shots];

    try {
      for (const slot of targetSlots) {
        for (let tick = 3; tick >= 1; tick -= 1) {
          if (runIdRef.current !== runId) return;
          setCountdown(tick);
          await new Promise((resolve) => window.setTimeout(resolve, 680));
        }
        if (runIdRef.current !== runId) return;
        setCountdown(null);
        setFlash(true);
        const frame = captureVideoFrame();
        window.setTimeout(() => {
          if (runIdRef.current === runId) setFlash(false);
        }, 180);

        if (frame) {
          updated[slot] = frame;
          setShots([...updated]);
        }

        if (slot !== targetSlots[targetSlots.length - 1]) {
          await new Promise((resolve) => window.setTimeout(resolve, 420));
        }
      }

      if (runIdRef.current === runId) {
        setRetakeSlot(null);
      }
    } finally {
      if (runIdRef.current === runId) {
        setCountdown(null);
        busyRef.current = false;
      }
    }
  }

  function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    setStatusError(null);
    setSavedSuccess(false);

    const nextShots = [...shots];
    const readers = files.slice(0, requiredShots).map((file) => {
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Read failed"));
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readers)
      .then((results) => {
        if (retakeSlot !== null && results[0]) {
          nextShots[retakeSlot] = results[0];
          setRetakeSlot(null);
        } else {
          let cursor = nextShots.findIndex((item, idx) => idx < requiredShots && !item);
          if (cursor === -1) cursor = 0;
          for (const url of results) {
            if (cursor < requiredShots) {
              nextShots[cursor] = url;
              cursor += 1;
            }
          }
        }
        setShots(nextShots);
      })
      .catch(() => {
        setStatusError("Could not read that image. Try another photo.");
      });

    event.target.value = "";
  }

  function handleRetakeAll() {
    runIdRef.current += 1;
    busyRef.current = false;
    setCountdown(null);
    setFlash(false);
    setShots([null, null, null]);
    setRetakeSlot(null);
    setPreviewDataUrl(null);
    setPreviewBlob(null);
    setStatusError(null);
    setSavedSuccess(false);
  }

  function handleRetakeOne(index: number) {
    const next = [...shots];
    next[index] = null;
    setShots(next);
    setRetakeSlot(index);
    setPreviewDataUrl(null);
    setPreviewBlob(null);
    setStatusError(null);
    setSavedSuccess(false);
  }

  function handleModeChange(nextMode: BoothMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    handleRetakeAll();
  }

  async function handleDownload(url: string) {
    const filename = `sa-fleur-${slug}-moment.png`;
    if (url.startsWith("http")) {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Download failed");
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        return;
      } catch {
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
    }

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async function handleSaveToCard() {
    if (!previewBlob || isDemo) return;
    setSaving(true);
    setStatusError(null);
    setSavedSuccess(false);

    try {
      const formData = new FormData();
      formData.set("photo", new File([previewBlob], "moment.png", { type: "image/png" }));

      const response = await fetch(`/api/cards/${encodeURIComponent(slug)}/moment`, {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json().catch(() => ({}))) as {
        momentPhotoUrl?: string;
        momentExpiresAt?: number;
        error?: string;
      };

      if (!response.ok || !payload.momentPhotoUrl) {
        setStatusError(
          payload.error ?? "Could not save to this card. You can still download it to your phone."
        );
        return;
      }

      setSavedUrl(payload.momentPhotoUrl);
      setSavedExpiresAt(payload.momentExpiresAt ?? null);
      setSavedSuccess(true);
      window.setTimeout(() => {
        setOpen(false);
      }, 900);
    } catch {
      setStatusError("Network error while saving. You can still download it directly.");
    } finally {
      setSaving(false);
    }
  }

  function openBooth() {
    setStatusError(null);
    setSavedSuccess(false);
    handleRetakeAll();
    setOpen(true);
  }

  function closeBooth() {
    runIdRef.current += 1;
    stopCamera();
    setCountdown(null);
    setFlash(false);
    busyRef.current = false;
    setOpen(false);
  }

  return (
    <section
      aria-label="Capture the moment photobooth"
      className="mx-auto w-full max-w-[560px] rounded-2xl border p-6 text-center sm:p-7"
      style={{
        backgroundColor: "var(--card-paper)",
        borderColor: "var(--card-line)",
      }}
    >
      <h2
        className="font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-[-0.02em]"
        style={{ color: "var(--card-ink)" }}
      >
        Capture the moment
      </h2>
      <p
        className="mx-auto mt-2 max-w-[40ch] text-sm leading-relaxed"
        style={{ color: "var(--card-ink-muted)" }}
      >
        Optional — snap a photostrip or polaroid with your bouquet. Download it anytime, or leave
        it on this card for 14 days before it auto-deletes.
      </p>

      {savedUrl && daysLeft !== null ? (
        <div className="mt-6 flex flex-col items-center gap-4">
          <div
            className="overflow-hidden rounded-xl border p-2"
            style={{ borderColor: "var(--card-line)", backgroundColor: "var(--card-subtle-bg)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={savedUrl}
              alt={`Captured bouquet moment for ${recipientName}`}
              className="max-h-[360px] w-auto rounded-lg object-contain"
            />
          </div>

          <span
            className="rounded-full border px-3 py-1 text-xs font-medium tabular-nums"
            style={{
              borderColor: "var(--card-line)",
              color: "var(--card-accent)",
              backgroundColor: "var(--card-subtle-bg)",
            }}
          >
            Saved on this card · {daysLeft} {daysLeft === 1 ? "day" : "days"} left
          </span>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => handleDownload(savedUrl)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--card-button-bg)",
                color: "var(--card-button-ink)",
              }}
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Download
            </button>
            <button
              type="button"
              onClick={openBooth}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border px-5 text-xs font-medium transition-colors"
              style={{
                borderColor: "var(--card-line)",
                color: "var(--card-ink)",
                backgroundColor: "var(--card-paper)",
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Retake photo
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <button
            type="button"
            onClick={openBooth}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border px-6 text-sm font-medium transition-opacity hover:opacity-85"
            style={{
              borderColor: "var(--card-line)",
              backgroundColor: "var(--card-subtle-bg)",
              color: "var(--card-ink)",
            }}
          >
            <Camera className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Open photobooth (optional)
          </button>
        </div>
      )}

      {/* Photobooth Modal */}
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="SA Fleur photobooth"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeBooth();
          }}
        >
          <div
            className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border p-5 text-left"
            style={{
              backgroundColor: "var(--card-paper)",
              borderColor: "var(--card-line)",
              color: "var(--card-ink)",
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-[family-name:var(--font-heading)] text-xl font-semibold">
                  {BRAND.shortName} Photobooth
                </h3>
                <p className="text-xs" style={{ color: "var(--card-ink-muted)" }}>
                  Optional keepsake · Retake anytime
                </p>
              </div>
              <button
                type="button"
                onClick={closeBooth}
                aria-label="Close photobooth"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                style={{ borderColor: "var(--card-line)", color: "var(--card-ink)" }}
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* Format toggle */}
            <div
              className="mt-4 grid grid-cols-2 gap-1 rounded-full border p-1"
              style={{
                borderColor: "var(--card-line)",
                backgroundColor: "var(--card-subtle-bg)",
              }}
            >
              {(["strip", "polaroid"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleModeChange(option)}
                  className="h-9 rounded-full text-xs font-medium transition-colors"
                  style={
                    mode === option
                      ? {
                          backgroundColor: "var(--card-paper)",
                          color: "var(--card-ink)",
                        }
                      : { color: "var(--card-ink-muted)" }
                  }
                >
                  {option === "strip" ? "3-Shot Strip" : "Single Polaroid"}
                </button>
              ))}
            </div>

            {/* Frame theme & photo tone pickers */}
            <div className="mt-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-medium" style={{ color: "var(--card-ink-muted)" }}>
                  Frame
                </span>
                {BOOTH_THEME_OPTIONS.map((option) => {
                  const meta = STRIP_PALETTES[option];
                  const selected = boothTheme === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setBoothTheme(option)}
                      aria-pressed={selected}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium transition-colors"
                      style={{
                        borderColor: selected ? "var(--card-ink)" : "var(--card-line)",
                        backgroundColor: selected ? "var(--card-subtle-bg)" : "var(--card-paper)",
                        color: "var(--card-ink)",
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 rounded-full border"
                        style={{
                          backgroundColor: meta.swatch,
                          borderColor: meta.accent,
                        }}
                      />
                      {meta.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-medium" style={{ color: "var(--card-ink-muted)" }}>
                  Tone
                </span>
                {PHOTO_TONE_OPTIONS.map((option) => {
                  const selected = photoTone === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setPhotoTone(option)}
                      aria-pressed={selected}
                      className="h-8 rounded-full border px-3 text-[11.5px] font-medium transition-colors"
                      style={{
                        borderColor: selected ? "var(--card-ink)" : "var(--card-line)",
                        backgroundColor: selected ? "var(--card-button-bg)" : "var(--card-paper)",
                        color: selected ? "var(--card-button-ink)" : "var(--card-ink)",
                      }}
                    >
                      {PHOTO_TONES[option].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {!isPreviewReady ? (
              <div className="mt-4 space-y-4">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border bg-black" style={{ borderColor: "var(--card-line)" }}>
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    style={{ filter: PHOTO_TONES[photoTone].cssFilter }}
                    className={`h-full w-full object-cover ${facingMode === "user" ? "-scale-x-100" : ""}`}
                  />

                  {countdown !== null ? (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                      <span className="font-[family-name:var(--font-heading)] text-7xl font-bold text-white drop-shadow-lg">
                        {countdown}
                      </span>
                    </div>
                  ) : null}

                  {flash ? (
                    <div className="pointer-events-none absolute inset-0 bg-white/90" />
                  ) : null}

                  {cameraError ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/75 p-5 text-center text-xs leading-relaxed text-white">
                      {cameraError}
                    </div>
                  ) : null}
                </div>

                {/* Slot progress thumbnails in 3-shot mode */}
                {mode === "strip" ? (
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((index) => {
                      const shot = shots[index];
                      return (
                        <div
                          key={index}
                          className="relative aspect-[4/3] overflow-hidden rounded-lg border text-center"
                          style={{
                            borderColor: shot ? "var(--card-accent)" : "var(--card-line)",
                            backgroundColor: "var(--card-subtle-bg)",
                          }}
                        >
                          {shot ? (
                            <>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={shot}
                                alt={`Shot ${index + 1}`}
                                className="h-full w-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => handleRetakeOne(index)}
                                aria-label={`Retake shot ${index + 1}`}
                                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white"
                              >
                                <RotateCcw className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                              </button>
                            </>
                          ) : (
                            <span
                              className="flex h-full items-center justify-center text-xs font-medium tabular-nums"
                              style={{ color: "var(--card-ink-muted)" }}
                            >
                              Shot {index + 1}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!cameraReady || countdown !== null}
                    onClick={runCountdownCapture}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--card-button-bg)",
                      color: "var(--card-button-ink)",
                    }}
                  >
                    <Camera className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    {retakeSlot !== null
                      ? `Retake shot ${retakeSlot + 1}`
                      : mode === "strip"
                        ? filledCount === 0
                          ? "Take 3 shots (3s timer)"
                          : `Snap remaining (${requiredShots - filledCount})`
                        : "Snap photo (3s timer)"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFacingMode((prev) => (prev === "user" ? "environment" : "user"))
                    }
                    aria-label="Flip camera"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border"
                    style={{ borderColor: "var(--card-line)", color: "var(--card-ink)" }}
                  >
                    <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>

                <div className="text-center">
                  <label
                    htmlFor="photobooth-upload"
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-medium"
                    style={{
                      borderColor: "var(--card-line)",
                      color: "var(--card-ink)",
                      backgroundColor: "var(--card-subtle-bg)",
                    }}
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Upload from camera / gallery instead
                  </label>
                  <input
                    ref={uploadInputRef}
                    id="photobooth-upload"
                    type="file"
                    accept="image/*"
                    multiple={mode === "strip"}
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div
                  className="flex justify-center rounded-xl border p-3"
                  style={{
                    borderColor: "var(--card-line)",
                    backgroundColor: "var(--card-subtle-bg)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewDataUrl ?? ""}
                    alt={`Photobooth preview for ${recipientName}`}
                    className="max-h-[380px] w-auto rounded-md object-contain"
                  />
                </div>

                {mode === "strip" ? (
                  <div className="flex items-center justify-center gap-2 text-xs">
                    <span style={{ color: "var(--card-ink-muted)" }}>Retake one:</span>
                    {[0, 1, 2].map((index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleRetakeOne(index)}
                        className="rounded-full border px-3 py-1 font-medium tabular-nums"
                        style={{
                          borderColor: "var(--card-line)",
                          color: "var(--card-ink)",
                        }}
                      >
                        #{index + 1}
                      </button>
                    ))}
                  </div>
                ) : null}

                {statusError ? (
                  <p className="rounded-xl border border-[#b42318]/30 bg-[#fef3f2] px-3 py-2 text-xs text-[#b42318]">
                    {statusError}
                  </p>
                ) : null}

                {savedSuccess ? (
                  <p className="flex items-center justify-center gap-1.5 rounded-xl border border-[#027a48]/30 bg-[#ecfdf3] px-3 py-2 text-xs font-medium text-[#027a48]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                    Saved to this card for 14 days!
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => previewDataUrl && handleDownload(previewDataUrl)}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-xs font-medium transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: "var(--card-button-bg)",
                      color: "var(--card-button-ink)",
                    }}
                  >
                    <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    Download PNG
                  </button>

                  {!isDemo ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSaveToCard}
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border px-4 text-xs font-medium disabled:opacity-50"
                      style={{
                        borderColor: "var(--card-line)",
                        backgroundColor: "var(--card-subtle-bg)",
                        color: "var(--card-ink)",
                      }}
                    >
                      <Save className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      {saving ? "Saving..." : "Save (14 days)"}
                    </button>
                  ) : null}
                </div>

                {isDemo ? (
                  <p className="text-center text-[11px]" style={{ color: "var(--card-ink-muted)" }}>
                    Demo mode — download directly to your phone! On real bouquet cards, you can also
                    save it here for 14 days.
                  </p>
                ) : null}

                <button
                  type="button"
                  onClick={handleRetakeAll}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border text-xs font-medium"
                  style={{ borderColor: "var(--card-line)", color: "var(--card-ink)" }}
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Retake all
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
