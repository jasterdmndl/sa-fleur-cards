import QRCode from "qrcode";
import { BRAND } from "@/config/brand";

export type QrExportMode = "envelope" | "branded" | "raw";
export type QrPatternStyle = "dots" | "rounded" | "classic";
export type QrTagTheme = "cream" | "blush" | "sunflower" | "noir";
export type QrSealContent = "monogram" | "custom" | "logo" | "none";
export type QrSealColor = "gold" | "rose" | "espresso";

export interface QrRenderOptions {
  url: string;
  mode: QrExportMode;
  pattern: QrPatternStyle;
  theme: QrTagTheme;
  sealContent: QrSealContent;
  customSealText: string;
  sealColor: QrSealColor;
  ctaText: string;
  recipientName: string;
  monogram: string;
  logoUrl: string;
}

interface TagPalette {
  bg: string;
  outerBorder: string;
  innerBorder: string;
  envBack: string;
  envPocket: string;
  envFlap: string;
  envStroke: string;
  qrBg: string;
  qrInk: string;
  ink: string;
  muted: string;
  accent: string;
  stem: string;
  flowerA: string;
  flowerB: string;
  flowerC: string;
  flowerCenter: string;
}

export const QR_TAG_THEME_LIST: ReadonlyArray<{
  id: QrTagTheme;
  label: string;
  swatch: string;
}> = [
  { id: "cream", label: "Cream", swatch: "#EFE4CE" },
  { id: "blush", label: "Blush", swatch: "#F4D8DC" },
  { id: "sunflower", label: "Sunflower", swatch: "#F6E2A5" },
  { id: "noir", label: "Noir", swatch: "#231E1A" },
];

const TAG_PALETTES: Record<QrTagTheme, TagPalette> = {
  cream: {
    bg: "#FDF8F0",
    outerBorder: "#D4AF37",
    innerBorder: "#E2D4B8",
    envBack: "#E5D5B9",
    envPocket: "#F3E8D4",
    envFlap: "#EDE0C7",
    envStroke: "#C9B083",
    qrBg: "#FFFDF9",
    qrInk: "#2B241D",
    ink: "#26211C",
    muted: "#6E6356",
    accent: "#9A761F",
    stem: "#5E7551",
    flowerA: "#E7B94B",
    flowerB: "#E49BA7",
    flowerC: "#9FB0C4",
    flowerCenter: "#8C631C",
  },
  blush: {
    bg: "#FCF1F3",
    outerBorder: "#B86B77",
    innerBorder: "#E8C9CE",
    envBack: "#E8C6CC",
    envPocket: "#F7E2E6",
    envFlap: "#F2D5DB",
    envStroke: "#CFA0A8",
    qrBg: "#FFFDFD",
    qrInk: "#352128",
    ink: "#2E1E24",
    muted: "#785860",
    accent: "#9B4D5A",
    stem: "#5E7551",
    flowerA: "#DE8697",
    flowerB: "#ECC26B",
    flowerC: "#B5A1CC",
    flowerCenter: "#9E6D24",
  },
  sunflower: {
    bg: "#FDF4D6",
    outerBorder: "#C4911F",
    innerBorder: "#EBD594",
    envBack: "#E7CE8A",
    envPocket: "#FBF0CE",
    envFlap: "#F5E4B2",
    envStroke: "#CCA951",
    qrBg: "#FFFEF9",
    qrInk: "#2C2210",
    ink: "#2C2210",
    muted: "#746036",
    accent: "#9A6F10",
    stem: "#526C45",
    flowerA: "#E8AF26",
    flowerB: "#DF7F67",
    flowerC: "#8EA56E",
    flowerCenter: "#5C3D18",
  },
  noir: {
    bg: "#191614",
    outerBorder: "#DFBE5A",
    innerBorder: "#3A332C",
    envBack: "#181412",
    envPocket: "#241F1B",
    envFlap: "#1E1916",
    envStroke: "#DFBE5A",
    qrBg: "#FAF6EE",
    qrInk: "#1D1916",
    ink: "#FAF6EE",
    muted: "#C4B9AB",
    accent: "#DFBE5A",
    stem: "#7E946E",
    flowerA: "#DFBE5A",
    flowerB: "#E6C7C2",
    flowerC: "#A7B2C2",
    flowerCenter: "#7D5E18",
  },
};

const SEAL_PALETTES: Record<
  QrSealColor,
  { hi: string; mid: string; low: string; stroke: string; text: string }
> = {
  gold: {
    hi: "#F6E299",
    mid: "#D4AF37",
    low: "#9B7720",
    stroke: "#9B7720",
    text: "#2A1E08",
  },
  rose: {
    hi: "#F1BCC5",
    mid: "#C47684",
    low: "#8F4956",
    stroke: "#8F4956",
    text: "#FFF8F9",
  },
  espresso: {
    hi: "#574B44",
    mid: "#2F2722",
    low: "#181310",
    stroke: "#B99A4E",
    text: "#F5DF98",
  },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function isInFinderEye(row: number, col: number, size: number): boolean {
  return (
    (row < 7 && col < 7) ||
    (row < 7 && col >= size - 7) ||
    (row >= size - 7 && col < 7)
  );
}

export function isInCenterCutout(row: number, col: number, size: number): boolean {
  const center = size / 2;
  const dx = col + 0.5 - center;
  const dy = row + 0.5 - center;
  const radius = size * 0.135;
  return dx * dx + dy * dy <= radius * radius;
}

function drawFinderEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  pattern: QrPatternStyle,
  fgColor: string,
  bgColor: string
): void {
  const eyeSize = cell * 7;

  if (pattern === "classic") {
    ctx.fillStyle = fgColor;
    ctx.fillRect(x, y, eyeSize, eyeSize);
    ctx.fillStyle = bgColor;
    ctx.fillRect(x + cell, y + cell, cell * 5, cell * 5);
    ctx.fillStyle = fgColor;
    ctx.fillRect(x + cell * 2, y + cell * 2, cell * 3, cell * 3);
    return;
  }

  const outerRadius = pattern === "dots" ? cell * 2.1 : cell * 1.4;
  const midRadius = pattern === "dots" ? cell * 1.5 : cell * 0.95;

  ctx.fillStyle = fgColor;
  drawRoundedRect(ctx, x, y, eyeSize, eyeSize, outerRadius);
  ctx.fill();

  ctx.fillStyle = bgColor;
  drawRoundedRect(ctx, x + cell, y + cell, cell * 5, cell * 5, midRadius);
  ctx.fill();

  ctx.fillStyle = fgColor;
  if (pattern === "dots") {
    ctx.beginPath();
    ctx.arc(x + cell * 3.5, y + cell * 3.5, cell * 1.45, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawRoundedRect(ctx, x + cell * 2, y + cell * 2, cell * 3, cell * 3, cell * 0.7);
    ctx.fill();
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawWaxSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  sealColor: QrSealColor,
  sealContent: QrSealContent,
  labelText: string,
  logoImg: HTMLImageElement | null
): void {
  const palette = SEAL_PALETTES[sealColor];
  const grad = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.3,
    radius * 0.1,
    cx,
    cy,
    radius
  );
  grad.addColorStop(0, palette.hi);
  grad.addColorStop(0.6, palette.mid);
  grad.addColorStop(1, palette.low);

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.22)";
  ctx.shadowBlur = Math.max(8, radius * 0.28);
  ctx.shadowOffsetY = Math.max(3, radius * 0.08);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = palette.stroke;
  ctx.lineWidth = Math.max(2, radius * 0.065);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  if (sealContent === "logo" && logoImg) {
    const imgR = radius * 0.84;
    ctx.beginPath();
    ctx.arc(cx, cy, imgR, 0, Math.PI * 2);
    ctx.clip();
    const scale = Math.max((imgR * 2) / logoImg.width, (imgR * 2) / logoImg.height);
    const dw = logoImg.width * scale;
    const dh = logoImg.height * scale;
    ctx.drawImage(logoImg, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
    return;
  }

  ctx.fillStyle = palette.text;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const textLen = labelText.length;
  const fontScale = textLen <= 2 ? 0.68 : textLen <= 4 ? 0.56 : 0.48;
  const fontSize = Math.round(radius * fontScale);
  ctx.font = `700 ${fontSize}px "Playfair Display", Georgia, serif`;
  ctx.fillText(labelText, cx, cy + fontSize * 0.04);
  ctx.restore();
}

function drawFuzzyDaisy(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  petalColor: string,
  centerColor: string,
  rotDeg = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotDeg * Math.PI) / 180);

  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.rotate((i * 72 * Math.PI) / 180);
    ctx.fillStyle = petalColor;
    ctx.strokeStyle = "rgba(40, 32, 26, 0.22)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.56, r * 0.33, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 248, 220, 0.8)";
  ctx.beginPath();
  ctx.arc(-r * 0.07, -r * 0.07, r * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFuzzyTulip(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  color: string,
  rotDeg = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotDeg * Math.PI) / 180);

  ctx.fillStyle = color;
  ctx.strokeStyle = "rgba(40, 32, 26, 0.2)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-s * 0.55, s * 0.25);
  ctx.quadraticCurveTo(-s * 0.7, -s * 0.6, -s * 0.25, -s * 0.75);
  ctx.quadraticCurveTo(0, -s * 0.45, 0, -s * 0.9);
  ctx.quadraticCurveTo(0, -s * 0.45, s * 0.25, -s * 0.75);
  ctx.quadraticCurveTo(s * 0.7, -s * 0.6, s * 0.55, s * 0.25);
  ctx.quadraticCurveTo(0, s * 0.65, -s * 0.55, s * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
  ctx.lineWidth = 3.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-s * 0.18, s * 0.32);
  ctx.quadraticCurveTo(-s * 0.15, -s * 0.2, -s * 0.2, -s * 0.55);
  ctx.moveTo(s * 0.18, s * 0.32);
  ctx.quadraticCurveTo(s * 0.15, -s * 0.2, s * 0.2, -s * 0.55);
  ctx.stroke();
  ctx.restore();
}

function drawQrMatrix(
  ctx: CanvasRenderingContext2D,
  url: string,
  pattern: QrPatternStyle,
  x: number,
  y: number,
  drawSize: number,
  bgColor: string,
  fgColor: string,
  skipCenterCutout: boolean
): void {
  const qr = QRCode.create(url, { errorCorrectionLevel: "H" });
  const size = qr.modules.size;
  const cell = drawSize / size;

  ctx.fillStyle = fgColor;
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (!qr.modules.get(row, col)) continue;
      if (isInFinderEye(row, col, size)) continue;
      if (skipCenterCutout && isInCenterCutout(row, col, size)) continue;

      const mx = x + col * cell;
      const my = y + row * cell;

      if (pattern === "classic") {
        ctx.fillRect(mx, my, cell + 0.3, cell + 0.3);
      } else if (pattern === "dots") {
        ctx.beginPath();
        ctx.arc(mx + cell / 2, my + cell / 2, cell * 0.43, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const inset = cell * 0.08;
        drawRoundedRect(
          ctx,
          mx + inset,
          my + inset,
          cell - inset * 2,
          cell - inset * 2,
          cell * 0.34
        );
        ctx.fill();
      }
    }
  }

  drawFinderEye(ctx, x, y, cell, pattern, fgColor, bgColor);
  drawFinderEye(ctx, x + (size - 7) * cell, y, cell, pattern, fgColor, bgColor);
  drawFinderEye(ctx, x, y + (size - 7) * cell, cell, pattern, fgColor, bgColor);
}

export function resolveSealLabel(options: Pick<QrRenderOptions, "sealContent" | "customSealText" | "monogram">): string {
  if (options.sealContent === "custom") {
    const trimmed = options.customSealText.trim().slice(0, 5);
    return trimmed || options.monogram;
  }
  return options.monogram;
}

export function resolveCtaLine(ctaText: string): string {
  const trimmed = ctaText.trim() || "Scan for your surprise";
  return trimmed.length > 36 ? `${trimmed.slice(0, 35)}…` : trimmed;
}

function renderEnvelopeMode(
  ctx: CanvasRenderingContext2D,
  options: QrRenderOptions,
  palette: TagPalette,
  sealLabel: string,
  logoImg: HTMLImageElement | null
): void {
  const width = 1100;
  const height = 1140;
  ctx.clearRect(0, 0, width, height);

  const scale = 3.55;
  ctx.save();
  ctx.scale(scale, scale);

  const w = 310;
  const envX = 56;
  const envW = w - envX * 2;
  const envTop = 186;
  const envBottom = 298;
  const envMidY = 230;

  // Envelope back flap
  ctx.fillStyle = palette.envBack;
  ctx.strokeStyle = palette.envStroke;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(envX, envTop);
  ctx.lineTo(w / 2, envTop - 44);
  ctx.lineTo(envX + envW, envTop);
  ctx.lineTo(envX + envW, envBottom);
  ctx.lineTo(envX, envBottom);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Curling fuzzy-wire stems tucked behind QR card
  ctx.save();
  ctx.strokeStyle = palette.stem;
  ctx.lineWidth = 2.1;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(74, 210);
  ctx.bezierCurveTo(60, 165, 54, 132, 45, 108);
  ctx.moveTo(84, 214);
  ctx.bezierCurveTo(72, 158, 68, 125, 70, 84);
  ctx.moveTo(70, 218);
  ctx.bezierCurveTo(48, 195, 36, 178, 28, 164);
  ctx.moveTo(236, 210);
  ctx.bezierCurveTo(250, 162, 254, 130, 264, 102);
  ctx.moveTo(226, 214);
  ctx.bezierCurveTo(238, 160, 242, 126, 240, 86);
  ctx.moveTo(240, 218);
  ctx.bezierCurveTo(262, 196, 272, 180, 280, 162);
  ctx.stroke();
  ctx.restore();

  // Fuzzy-wire blooms peeking outside the QR quiet zone
  ctx.save();
  ctx.scale(1 / scale, 1 / scale);
  drawFuzzyTulip(ctx, 42 * scale, 108 * scale, 22 * scale, palette.flowerC, -28);
  drawFuzzyDaisy(ctx, 66 * scale, 80 * scale, 15 * scale, palette.flowerA, palette.flowerCenter, 12);
  drawFuzzyDaisy(ctx, 29 * scale, 162 * scale, 16 * scale, palette.flowerB, palette.flowerCenter, -8);
  drawFuzzyDaisy(ctx, 63 * scale, 140 * scale, 11 * scale, palette.flowerB, palette.flowerCenter, 22);

  drawFuzzyTulip(ctx, 266 * scale, 108 * scale, 21 * scale, palette.flowerB, 28);
  drawFuzzyDaisy(ctx, 242 * scale, 78 * scale, 15 * scale, palette.flowerC, palette.flowerCenter, -14);
  drawFuzzyDaisy(ctx, 280 * scale, 160 * scale, 15 * scale, palette.flowerA, palette.flowerCenter, 18);
  drawFuzzyDaisy(ctx, 248 * scale, 142 * scale, 11 * scale, palette.flowerA, palette.flowerCenter, -24);
  ctx.restore();

  // Crisp light QR note card peeking out of the envelope (kept clear of envelope lip & leaves)
  const cardW = 158;
  const cardH = 160;
  const cardX = (w - cardW) / 2;
  const cardY = 30;
  const qrSize = 128;
  const qrX = cardX + (cardW - qrSize) / 2;
  const qrY = cardY + 12;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.12)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = palette.qrBg;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 12);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = palette.innerBorder;
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 12);
  ctx.stroke();

  drawQrMatrix(
    ctx,
    options.url,
    options.pattern,
    qrX,
    qrY,
    qrSize,
    palette.qrBg,
    palette.qrInk,
    false
  );

  // Front envelope pocket flaps
  ctx.fillStyle = palette.envFlap;
  ctx.strokeStyle = palette.envStroke;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(envX, envTop);
  ctx.lineTo(w / 2, envMidY);
  ctx.lineTo(envX, envBottom);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(envX + envW, envTop);
  ctx.lineTo(w / 2, envMidY);
  ctx.lineTo(envX + envW, envBottom);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.envPocket;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(envX, envBottom);
  ctx.lineTo(w / 2, envMidY - 8);
  ctx.lineTo(envX + envW, envBottom);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny tucked leaves at envelope lip
  ctx.save();
  ctx.fillStyle = palette.stem;
  ctx.globalAlpha = 0.85;
  ctx.translate(118, 196);
  ctx.rotate((-28 * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = palette.stem;
  ctx.globalAlpha = 0.85;
  ctx.translate(192, 196);
  ctx.rotate((28 * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Customizable wax seal at envelope V-point
  if (options.sealContent !== "none") {
    ctx.save();
    ctx.scale(1 / scale, 1 / scale);
    drawWaxSeal(
      ctx,
      (w / 2) * scale,
      (envMidY - 8) * scale,
      18.5 * scale,
      options.sealColor,
      options.sealContent,
      sealLabel,
      logoImg
    );
    ctx.restore();
  }

  // Clean typography on envelope front (clamped to V-flap width)
  ctx.fillStyle = palette.ink;
  ctx.textAlign = "center";
  ctx.font = '700 13.5px "Playfair Display", Georgia, serif';
  ctx.fillText(BRAND.name, w / 2, 264, envW - 24);

  ctx.fillStyle = palette.muted;
  ctx.font = '500 9.8px "Inter", system-ui, sans-serif';
  ctx.fillText(resolveCtaLine(options.ctaText), w / 2, 278, envW - 24);

  const recipient =
    options.recipientName.length > 26
      ? `${options.recipientName.slice(0, 25)}…`
      : options.recipientName;
  ctx.fillStyle = palette.accent;
  ctx.font = '500 8.8px "Inter", system-ui, sans-serif';
  ctx.fillText(`For ${recipient}`, w / 2, 290, envW - 20);

  ctx.restore();
}

export async function renderCustomQrToCanvas(
  canvas: HTMLCanvasElement,
  options: QrRenderOptions
): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const palette = TAG_PALETTES[options.theme];
  const sealLabel = resolveSealLabel(options);
  const logoImg =
    options.sealContent === "logo" ? await loadImage(options.logoUrl) : null;

  if (options.mode === "envelope") {
    canvas.width = 1100;
    canvas.height = 1140;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    renderEnvelopeMode(ctx, options, palette, sealLabel, logoImg);
    return;
  }

  if (options.mode === "raw") {
    const size = 1000;
    const quiet = 88;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, size, size);

    const hasSeal = options.sealContent !== "none";
    drawQrMatrix(
      ctx,
      options.url,
      options.pattern,
      quiet,
      quiet,
      size - quiet * 2,
      "#FFFFFF",
      "#1F1C19",
      hasSeal
    );

    if (hasSeal) {
      const cx = size / 2;
      const cy = size / 2;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx, cy, (size - quiet * 2) * 0.132, 0, Math.PI * 2);
      ctx.fill();

      drawWaxSeal(
        ctx,
        cx,
        cy,
        (size - quiet * 2) * 0.112,
        options.sealColor,
        options.sealContent,
        sealLabel,
        logoImg
      );
    }
    return;
  }

  // Hanging branded stationery tag mode
  const width = 1000;
  const height = 1280;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = palette.outerBorder;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 52, 52, width - 104, height - 104, 40);
  ctx.stroke();

  ctx.strokeStyle = palette.innerBorder;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 70, 70, width - 140, height - 140, 30);
  ctx.stroke();

  // Top-center ribbon punch-hole guide
  ctx.save();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.arc(width / 2, 108, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = palette.ink;
  ctx.textAlign = "center";
  ctx.font = '700 58px "Playfair Display", Georgia, serif';
  ctx.fillText(BRAND.name, width / 2, 214);

  ctx.strokeStyle = palette.outerBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 58, 246);
  ctx.lineTo(width / 2 + 58, 246);
  ctx.stroke();

  const qrSize = 620;
  const qrX = (width - qrSize) / 2;
  const qrY = 304;
  const cardPad = 36;

  ctx.fillStyle = palette.qrBg;
  ctx.strokeStyle = palette.innerBorder;
  ctx.lineWidth = 3;
  drawRoundedRect(
    ctx,
    qrX - cardPad,
    qrY - cardPad,
    qrSize + cardPad * 2,
    qrSize + cardPad * 2,
    34
  );
  ctx.fill();
  ctx.stroke();

  const hasSeal = options.sealContent !== "none";
  drawQrMatrix(
    ctx,
    options.url,
    options.pattern,
    qrX,
    qrY,
    qrSize,
    palette.qrBg,
    palette.qrInk,
    hasSeal
  );

  if (hasSeal) {
    const cx = qrX + qrSize / 2;
    const cy = qrY + qrSize / 2;
    ctx.fillStyle = palette.qrBg;
    ctx.beginPath();
    ctx.arc(cx, cy, qrSize * 0.132, 0, Math.PI * 2);
    ctx.fill();

    drawWaxSeal(
      ctx,
      cx,
      cy,
      qrSize * 0.112,
      options.sealColor,
      options.sealContent,
      sealLabel,
      logoImg
    );
  }

  ctx.fillStyle = palette.ink;
  ctx.font = '600 40px "Playfair Display", Georgia, serif';
  ctx.fillText(resolveCtaLine(options.ctaText), width / 2, 1046);

  const recipient =
    options.recipientName.length > 26
      ? `${options.recipientName.slice(0, 25)}…`
      : options.recipientName;
  ctx.fillStyle = palette.muted;
  ctx.font = '500 28px "Inter", system-ui, sans-serif';
  ctx.fillText(`For ${recipient}`, width / 2, 1102);

  ctx.fillStyle = palette.accent;
  ctx.font = '500 22px "Inter", system-ui, sans-serif';
  ctx.fillText(BRAND.instagramHandle, width / 2, 1164);
}
