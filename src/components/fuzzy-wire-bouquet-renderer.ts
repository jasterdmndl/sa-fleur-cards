import type { CardTheme } from "@/modules/cards/domain/types";

export const BOUQUET_LOGICAL_WIDTH = 300;
export const BOUQUET_LOGICAL_HEIGHT = 340;

export interface RenderState {
  progress: number;
  timeMs: number;
  tiltX: number;
  tiltY: number;
}

interface TulipShade {
  pale: string;
  main: string;
  deep: string;
  heart: string;
  core: string;
  rim: string;
}

export interface BouquetPalette {
  tulipA: TulipShade;
  tulipB: TulipShade;
  stemLight: string;
  stemMain: string;
  stemShadow: string;
  stemCore: string;
  fillerLight: string;
  fillerMain: string;
  fillerShadow: string;
  paperLight: string;
  paperMid: string;
  paperShadow: string;
  paperInside: string;
  paperCrease: string;
  paperWeave: string;
  ribbonLight: string;
  ribbonMain: string;
  ribbonShadow: string;
  rayColor: string;
  rayAlpha: number;
  mote: string;
  driftPetal: string;
}

export const BOUQUET_PALETTES: Record<CardTheme, BouquetPalette> = {
  cream: {
    tulipA: {
      pale: "#FAD8E0",
      main: "#E58FA5",
      deep: "#B9526D",
      heart: "#7D2C45",
      core: "#8E3852",
      rim: "#FFF0F4",
    },
    tulipB: {
      pale: "#FCE6EB",
      main: "#F0A9B8",
      deep: "#C96A80",
      heart: "#8F3C52",
      core: "#A04C62",
      rim: "#FFF6F8",
    },
    stemLight: "#8FA874",
    stemMain: "#6D8652",
    stemShadow: "#485C35",
    stemCore: "#364628",
    fillerLight: "#FFFDF8",
    fillerMain: "#F3EBDC",
    fillerShadow: "#C9BDAA",
    paperLight: "#DFC8A4",
    paperMid: "#C5A87D",
    paperShadow: "#8C6F49",
    paperInside: "#5A442A",
    paperCrease: "#7A5F3D",
    paperWeave: "rgba(92, 68, 38, 0.14)",
    ribbonLight: "#F0C7CF",
    ribbonMain: "#D38F9E",
    ribbonShadow: "#995B6A",
    rayColor: "#F6DFB0",
    rayAlpha: 0.22,
    mote: "#D4AF37",
    driftPetal: "#EFA9B8",
  },
  blush: {
    tulipA: {
      pale: "#F6C8D6",
      main: "#CE6A88",
      deep: "#973855",
      heart: "#631F35",
      core: "#752940",
      rim: "#FDE7EE",
    },
    tulipB: {
      pale: "#FCE4EC",
      main: "#EE9EB6",
      deep: "#BC5F7A",
      heart: "#7E324B",
      core: "#91425B",
      rim: "#FFF5F8",
    },
    stemLight: "#88A07A",
    stemMain: "#667E59",
    stemShadow: "#43563A",
    stemCore: "#31412A",
    fillerLight: "#FFFBF9",
    fillerMain: "#F4E5E2",
    fillerShadow: "#C9B0AC",
    paperLight: "#F7EAEB",
    paperMid: "#E6D0D3",
    paperShadow: "#B6969C",
    paperInside: "#7D5B62",
    paperCrease: "#9E7880",
    paperWeave: "rgba(128, 86, 94, 0.12)",
    ribbonLight: "#EFC8B7",
    ribbonMain: "#C98D79",
    ribbonShadow: "#8E594A",
    rayColor: "#F7D5DC",
    rayAlpha: 0.24,
    mote: "#C98D79",
    driftPetal: "#EE9EB6",
  },
  noir: {
    tulipA: {
      pale: "#F7E6B0",
      main: "#D6AE4F",
      deep: "#9B7421",
      heart: "#5D420B",
      core: "#735312",
      rim: "#FFF4CC",
    },
    tulipB: {
      pale: "#F0CFC3",
      main: "#C78E7B",
      deep: "#8E5746",
      heart: "#542C22",
      core: "#6B3C2F",
      rim: "#FDE7DF",
    },
    stemLight: "#98AE7B",
    stemMain: "#708556",
    stemShadow: "#465734",
    stemCore: "#313F23",
    fillerLight: "#FFF7E2",
    fillerMain: "#E5D2AA",
    fillerShadow: "#A18C63",
    paperLight: "#4B443E",
    paperMid: "#342E29",
    paperShadow: "#1D1916",
    paperInside: "#100D0B",
    paperCrease: "#25201C",
    paperWeave: "rgba(223, 190, 90, 0.08)",
    ribbonLight: "#F5DC8D",
    ribbonMain: "#CFA640",
    ribbonShadow: "#8A691B",
    rayColor: "#E8C96D",
    rayAlpha: 0.14,
    mote: "#E6C666",
    driftPetal: "#D6AE4F",
  },
};

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

interface TulipSpec {
  id: number;
  head: Vec3;
  stemControl: Vec3;
  stemBase: Vec3;
  tiltX: number;
  tiltZ: number;
  yaw: number;
  scale: number;
  openness: number;
  shade: "A" | "B";
  delay: number;
}

interface LeafSpec {
  base: Vec3;
  ctrl: Vec3;
  tip: Vec3;
  width: number;
  delay: number;
  seed: number;
}

interface FillerSpec {
  twigBase: Vec3;
  head: Vec3;
  radius: number;
  delay: number;
  seed: number;
}

interface TulipFrame {
  right: Vec3;
  up: Vec3;
  forward: Vec3;
}

const KEY_LIGHT = normalize({ x: -0.55, y: -0.68, z: 0.48 });
const RIM_LIGHT = normalize({ x: 0.65, y: -0.2, z: 0.72 });

const CENTER_X = BOUQUET_LOGICAL_WIDTH * 0.5;
const CENTER_Y = BOUQUET_LOGICAL_HEIGHT * 0.54;
const FOCAL = 460;

// 5-stem tulip cluster matching the silhouette of the reference bouquet:
// 2 taller back blooms + 3 lush front/center blooms converging into the paper waist.
const TULIP_SPECS: readonly TulipSpec[] = [
  {
    id: 0,
    head: { x: -38, y: -88, z: -26 },
    stemControl: { x: -24, y: -12, z: -16 },
    stemBase: { x: -4, y: 76, z: -6 },
    tiltX: 0.22,
    tiltZ: 0.34,
    yaw: 0.4,
    scale: 0.94,
    openness: 0.68,
    shade: "B",
    delay: 0.24,
  },
  {
    id: 1,
    head: { x: 40, y: -84, z: -28 },
    stemControl: { x: 26, y: -10, z: -18 },
    stemBase: { x: 5, y: 76, z: -6 },
    tiltX: 0.2,
    tiltZ: -0.32,
    yaw: 1.9,
    scale: 0.92,
    openness: 0.72,
    shade: "A",
    delay: 0.3,
  },
  {
    id: 2,
    head: { x: -48, y: -50, z: 8 },
    stemControl: { x: -30, y: 12, z: 2 },
    stemBase: { x: -6, y: 76, z: 0 },
    tiltX: 0.36,
    tiltZ: 0.48,
    yaw: 1.1,
    scale: 0.98,
    openness: 0.62,
    shade: "A",
    delay: 0.36,
  },
  {
    id: 3,
    head: { x: 48, y: -46, z: 10 },
    stemControl: { x: 30, y: 14, z: 4 },
    stemBase: { x: 6, y: 76, z: 0 },
    tiltX: 0.34,
    tiltZ: -0.44,
    yaw: 2.6,
    scale: 0.96,
    openness: 0.58,
    shade: "B",
    delay: 0.42,
  },
  {
    id: 4,
    head: { x: 0, y: -62, z: 24 },
    stemControl: { x: 2, y: 6, z: 14 },
    stemBase: { x: 0, y: 76, z: 4 },
    tiltX: 0.42,
    tiltZ: 0.04,
    yaw: 0.75,
    scale: 1.08,
    openness: 0.46,
    shade: "A",
    delay: 0.48,
  },
];

const LEAF_SPECS: readonly LeafSpec[] = [
  {
    base: { x: -8, y: 58, z: -12 },
    ctrl: { x: -64, y: -6, z: -16 },
    tip: { x: -88, y: -64, z: -20 },
    width: 11,
    delay: 0.14,
    seed: 101,
  },
  {
    base: { x: 8, y: 58, z: -12 },
    ctrl: { x: 66, y: -4, z: -16 },
    tip: { x: 86, y: -62, z: -18 },
    width: 11,
    delay: 0.18,
    seed: 202,
  },
  {
    base: { x: -6, y: 56, z: 6 },
    ctrl: { x: -58, y: 18, z: 12 },
    tip: { x: -78, y: -22, z: 16 },
    width: 10,
    delay: 0.22,
    seed: 303,
  },
  {
    base: { x: 6, y: 56, z: 6 },
    ctrl: { x: 58, y: 16, z: 14 },
    tip: { x: 76, y: -20, z: 18 },
    width: 10,
    delay: 0.26,
    seed: 404,
  },
  {
    base: { x: 0, y: 54, z: 18 },
    ctrl: { x: -16, y: 16, z: 24 },
    tip: { x: -24, y: -24, z: 26 },
    width: 9,
    delay: 0.28,
    seed: 505,
  },
];

// 12 tiny fuzzy baby's-breath filler tufts tucked around the tulips
const FILLER_SPECS: readonly FillerSpec[] = [
  { twigBase: { x: -18, y: -22, z: -14 }, head: { x: -64, y: -74, z: -16 }, radius: 5.2, delay: 0.52, seed: 601 },
  { twigBase: { x: -18, y: -22, z: -14 }, head: { x: -18, y: -112, z: -20 }, radius: 4.8, delay: 0.55, seed: 602 },
  { twigBase: { x: 18, y: -20, z: -14 }, head: { x: 16, y: -110, z: -22 }, radius: 5.0, delay: 0.56, seed: 603 },
  { twigBase: { x: 18, y: -20, z: -14 }, head: { x: 66, y: -72, z: -16 }, radius: 5.0, delay: 0.58, seed: 604 },
  { twigBase: { x: -26, y: -12, z: 4 }, head: { x: -74, y: -38, z: 6 }, radius: 4.6, delay: 0.6, seed: 605 },
  { twigBase: { x: 26, y: -12, z: 4 }, head: { x: 74, y: -34, z: 8 }, radius: 4.8, delay: 0.62, seed: 606 },
  { twigBase: { x: -20, y: -28, z: 12 }, head: { x: -26, y: -62, z: 20 }, radius: 4.4, delay: 0.64, seed: 607 },
  { twigBase: { x: 20, y: -28, z: 12 }, head: { x: 28, y: -58, z: 20 }, radius: 4.4, delay: 0.66, seed: 608 },
  { twigBase: { x: -14, y: -10, z: 14 }, head: { x: -34, y: -24, z: 24 }, radius: 4.8, delay: 0.68, seed: 609 },
  { twigBase: { x: 14, y: -10, z: 14 }, head: { x: 34, y: -22, z: 24 }, radius: 4.6, delay: 0.7, seed: 610 },
  { twigBase: { x: 0, y: -32, z: -8 }, head: { x: -2, y: -96, z: -10 }, radius: 4.6, delay: 0.72, seed: 611 },
  { twigBase: { x: 0, y: -16, z: 20 }, head: { x: 4, y: -24, z: 32 }, radius: 4.4, delay: 0.74, seed: 612 },
];

const RGB_CACHE = new Map<string, Rgb>();

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function hexToRgb(hex: string): Rgb {
  const cached = RGB_CACHE.get(hex);
  if (cached) return cached;

  const clean = hex.replace("#", "");
  const num = Number.parseInt(clean, 16);
  const rgb: Rgb = {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
  RGB_CACHE.set(hex, rgb);
  return rgb;
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  const k = clamp01(t);
  return {
    r: a.r + (b.r - a.r) * k,
    g: a.g + (b.g - a.g) * k,
    b: a.b + (b.b - a.b) * k,
  };
}

function rgbToCss(rgb: Rgb, alpha = 1): string {
  const r = Math.max(0, Math.min(255, Math.round(rgb.r)));
  const g = Math.max(0, Math.min(255, Math.round(rgb.g)));
  const b = Math.max(0, Math.min(255, Math.round(rgb.b)));
  if (alpha >= 0.999) return `rgb(${r},${g},${b})`;
  return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}

function add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function scaleVec(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function rotateX(v: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return {
    x: v.x,
    y: v.y * c - v.z * s,
    z: v.y * s + v.z * c,
  };
}

function rotateY(v: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return {
    x: v.x * c + v.z * s,
    y: v.y,
    z: -v.x * s + v.z * c,
  };
}

function rotateZ(v: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return {
    x: v.x * c - v.y * s,
    y: v.x * s + v.y * c,
    z: v.z,
  };
}

function transformCamera(p: Vec3, yaw: number, pitch: number): Vec3 {
  return rotateX(rotateY(p, yaw), pitch);
}

function project3D(p: Vec3, yaw: number, pitch: number): ProjectedPoint {
  const r = transformCamera(p, yaw, pitch);
  const depth = FOCAL + r.z;
  const scale = FOCAL / Math.max(120, depth);
  return {
    x: CENTER_X + r.x * scale,
    y: CENTER_Y + r.y * scale,
    z: r.z,
    scale,
  };
}

function bezierPoint(p0: Vec3, p1: Vec3, p2: Vec3, t: number): Vec3 {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    z: u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z,
  };
}

function buildTulipFrame(tiltX: number, tiltZ: number, yaw: number): TulipFrame {
  const apply = (v: Vec3) => rotateZ(rotateX(rotateY(v, yaw), tiltX), tiltZ);
  return {
    right: apply({ x: 1, y: 0, z: 0 }),
    up: apply({ x: 0, y: -1, z: 0 }),
    forward: apply({ x: 0, y: 0, z: 1 }),
  };
}

function localToWorld(local: Vec3, origin: Vec3, frame: TulipFrame, scale: number): Vec3 {
  const lx = local.x * scale;
  const ly = local.y * scale;
  const lz = local.z * scale;
  return {
    x: origin.x + frame.right.x * lx + frame.up.x * ly + frame.forward.x * lz,
    y: origin.y + frame.right.y * lx + frame.up.y * ly + frame.forward.y * lz,
    z: origin.z + frame.right.z * lx + frame.up.z * ly + frame.forward.z * lz,
  };
}

function drawLightRays(
  ctx: CanvasRenderingContext2D,
  palette: BouquetPalette,
  alphaScale: number
) {
  if (alphaScale <= 0.01) return;
  const rayRgb = hexToRgb(palette.rayColor);
  const rays = [
    { x0: 14, y0: -18, width: 58, dx: 182, dy: 280, strength: 0.9 },
    { x0: 76, y0: -24, width: 42, dx: 162, dy: 292, strength: 0.68 },
    { x0: -28, y0: 26, width: 50, dx: 170, dy: 260, strength: 0.56 },
  ];

  ctx.save();
  for (const ray of rays) {
    const grad = ctx.createLinearGradient(ray.x0, ray.y0, ray.x0 + ray.dx, ray.y0 + ray.dy);
    const a = palette.rayAlpha * ray.strength * alphaScale;
    grad.addColorStop(0, rgbToCss(rayRgb, 0));
    grad.addColorStop(0.28, rgbToCss(rayRgb, a));
    grad.addColorStop(0.62, rgbToCss(rayRgb, a * 0.45));
    grad.addColorStop(1, rgbToCss(rayRgb, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(ray.x0, ray.y0);
    ctx.lineTo(ray.x0 + ray.width, ray.y0 - 8);
    ctx.lineTo(ray.x0 + ray.dx + ray.width * 1.4, ray.y0 + ray.dy);
    ctx.lineTo(ray.x0 + ray.dx - ray.width * 0.25, ray.y0 + ray.dy + 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFuzzyStem(
  ctx: CanvasRenderingContext2D,
  spec: TulipSpec,
  progress: number,
  yaw: number,
  pitch: number,
  palette: BouquetPalette
) {
  if (progress <= 0.02) return;
  const steps = 28;
  const limit = Math.max(2, Math.floor(steps * clamp01(progress)));
  const main = hexToRgb(palette.stemMain);
  const light = hexToRgb(palette.stemLight);
  const shadow = hexToRgb(palette.stemShadow);

  ctx.save();
  ctx.lineCap = "round";

  for (let i = 0; i <= limit; i += 1) {
    const t = i / steps;
    const p = bezierPoint(spec.stemBase, spec.stemControl, spec.head, t);
    const pNext = bezierPoint(
      spec.stemBase,
      spec.stemControl,
      spec.head,
      Math.min(1, t + 0.04)
    );
    const proj = project3D(p, yaw, pitch);
    const projNext = project3D(pNext, yaw, pitch);
    const dx = projNext.x - proj.x;
    const dy = projNext.y - proj.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    const n1 = seededNoise(spec.id * 97 + i * 3.1);
    const n2 = seededNoise(spec.id * 97 + i * 5.7 + 40);
    const radius = (3.4 + n1 * 2.2) * proj.scale;

    ctx.strokeStyle = rgbToCss(mixRgb(shadow, light, 0.35 + n2 * 0.4));
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(proj.x - nx * radius, proj.y - ny * radius);
    ctx.lineTo(proj.x + nx * (radius * 0.9), proj.y + ny * (radius * 0.9));
    ctx.stroke();
  }

  // Subtle twisted chenille core wire
  ctx.strokeStyle = palette.stemCore;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i <= limit; i += 1) {
    const t = i / steps;
    const p = project3D(bezierPoint(spec.stemBase, spec.stemControl, spec.head, t), yaw, pitch);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();

  // Soft sunlit stem highlight
  ctx.strokeStyle = rgbToCss(mixRgb(main, light, 0.6), 0.35);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawFuzzyLeaf(
  ctx: CanvasRenderingContext2D,
  spec: LeafSpec,
  progress: number,
  yaw: number,
  pitch: number,
  palette: BouquetPalette
) {
  if (progress <= 0.02) return;
  const steps = 26;
  const limit = Math.max(2, Math.floor(steps * clamp01(progress)));
  const main = hexToRgb(palette.stemMain);
  const light = hexToRgb(palette.stemLight);
  const shadow = hexToRgb(palette.stemShadow);

  const leftEdge: ProjectedPoint[] = [];
  const rightEdge: ProjectedPoint[] = [];
  const spine: ProjectedPoint[] = [];

  for (let i = 0; i <= limit; i += 1) {
    const t = i / steps;
    const p = bezierPoint(spec.base, spec.ctrl, spec.tip, t);
    const pNext = bezierPoint(spec.base, spec.ctrl, spec.tip, Math.min(1, t + 0.04));
    const tan = normalize(sub(pNext, p));
    const side = normalize(cross(tan, { x: 0, y: 0, z: 1 }));
    const w = Math.sin(t * Math.PI) * spec.width * (1 - 0.15 * t);

    spine.push(project3D(p, yaw, pitch));
    leftEdge.push(project3D(add(p, scaleVec(side, w)), yaw, pitch));
    rightEdge.push(project3D(sub(p, scaleVec(side, w)), yaw, pitch));
  }

  ctx.save();
  // Soft velvet leaf body
  const first = spine[0];
  const last = spine[spine.length - 1];
  const grad = ctx.createLinearGradient(first.x, first.y, last.x, last.y);
  grad.addColorStop(0, palette.stemShadow);
  grad.addColorStop(0.55, palette.stemMain);
  grad.addColorStop(1, palette.stemLight);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
  for (let i = 1; i < leftEdge.length; i += 1) {
    ctx.lineTo(leftEdge[i].x, leftEdge[i].y);
  }
  for (let i = rightEdge.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(rightEdge[i].x, rightEdge[i].y);
  }
  ctx.closePath();
  ctx.fill();

  // Dense plush chenille bristles along both folded leaf wire edges
  ctx.lineCap = "round";
  ctx.lineWidth = 1.25;
  for (let i = 1; i < leftEdge.length; i += 1) {
    const n1 = seededNoise(spec.seed + i * 2.3);
    const n2 = seededNoise(spec.seed + i * 4.1 + 50);
    const l = leftEdge[i];
    const r = rightEdge[i];
    const dx = l.x - r.x;
    const dy = l.y - r.y;
    const len = Math.hypot(dx, dy) || 1;
    const ox = dx / len;
    const oy = dy / len;
    const tuftL = (2.6 + n1 * 2.5) * l.scale;
    const tuftR = (2.6 + n2 * 2.5) * r.scale;

    ctx.strokeStyle = rgbToCss(mixRgb(main, light, 0.3 + n1 * 0.45));
    ctx.beginPath();
    ctx.moveTo(l.x - ox * 1.4, l.y - oy * 1.4);
    ctx.lineTo(l.x + ox * tuftL, l.y + oy * tuftL);
    ctx.stroke();

    ctx.strokeStyle = rgbToCss(mixRgb(shadow, main, 0.35 + n2 * 0.45));
    ctx.beginPath();
    ctx.moveTo(r.x + ox * 1.4, r.y + oy * 1.4);
    ctx.lineTo(r.x - ox * tuftR, r.y - oy * tuftR);
    ctx.stroke();
  }

  // Subtle center stem wire
  ctx.strokeStyle = palette.stemCore;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  spine.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.restore();
}

function drawFillerBud(
  ctx: CanvasRenderingContext2D,
  spec: FillerSpec,
  progress: number,
  yaw: number,
  pitch: number,
  palette: BouquetPalette
) {
  if (progress <= 0.02) return;
  const pScale = easeOutCubic(progress);
  const baseProj = project3D(spec.twigBase, yaw, pitch);
  const headPos: Vec3 = {
    x: spec.twigBase.x + (spec.head.x - spec.twigBase.x) * pScale,
    y: spec.twigBase.y + (spec.head.y - spec.twigBase.y) * pScale,
    z: spec.twigBase.z + (spec.head.z - spec.twigBase.z) * pScale,
  };
  const headProj = project3D(headPos, yaw, pitch);
  const r = spec.radius * headProj.scale * pScale;

  ctx.save();
  // Delicate stem twig
  ctx.strokeStyle = palette.stemMain;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(baseProj.x, baseProj.y);
  ctx.lineTo(headProj.x, headProj.y);
  ctx.stroke();

  // Fuzzy white baby's-breath pom-pom cluster
  ctx.globalAlpha = 1;
  const grad = ctx.createRadialGradient(
    headProj.x - r * 0.3,
    headProj.y - r * 0.35,
    r * 0.1,
    headProj.x,
    headProj.y,
    r * 1.1
  );
  grad.addColorStop(0, palette.fillerLight);
  grad.addColorStop(0.65, palette.fillerMain);
  grad.addColorStop(1, palette.fillerShadow);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(headProj.x, headProj.y, r, 0, Math.PI * 2);
  ctx.fill();

  const strands = 12;
  ctx.lineCap = "round";
  ctx.lineWidth = 1.05;
  const lightRgb = hexToRgb(palette.fillerLight);
  const shadowRgb = hexToRgb(palette.fillerShadow);
  for (let i = 0; i < strands; i += 1) {
    const n = seededNoise(spec.seed + i * 7.3);
    const angle = (i / strands) * Math.PI * 2 + n * 0.4;
    const len = r * (0.95 + n * 0.55);
    ctx.strokeStyle = rgbToCss(
      mixRgb(shadowRgb, lightRgb, 0.55 + Math.max(0, -Math.sin(angle) - Math.cos(angle)) * 0.25)
    );
    ctx.beginPath();
    ctx.moveTo(headProj.x + Math.cos(angle) * r * 0.25, headProj.y + Math.sin(angle) * r * 0.25);
    ctx.lineTo(headProj.x + Math.cos(angle) * len, headProj.y + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();
}

interface PetalSurface {
  sortZ: number;
  isOuter: boolean;
  petalIndex: number;
  shade: TulipShade;
  grid: ProjectedPoint[][];
  normalGrid: Vec3[][];
}

function buildPetalSurface(
  spec: TulipSpec,
  frame: TulipFrame,
  petalIndex: number,
  openFactor: number,
  bloomScale: number,
  yaw: number,
  pitch: number,
  shade: TulipShade
): PetalSurface {
  const isOuter = petalIndex % 2 === 0;
  const baseAngle = spec.yaw + (petalIndex / 6) * Math.PI * 2 + (isOuter ? 0 : 0.08);
  const rows = 6;
  const cols = 4;
  const petalHeight = (isOuter ? 38 : 41) * bloomScale;
  const widthFactor = isOuter ? 1.06 : 0.92;
  const open = spec.openness * openFactor;

  const worldGrid: Vec3[][] = [];
  const grid: ProjectedPoint[][] = [];

  for (let r = 0; r <= rows; r += 1) {
    const s = r / rows;
    // Closed vs opened radial profile inspired by parametric tulip math
    const closedR = 2.8 + Math.pow(Math.sin(s * Math.PI * 0.94), 0.72) * 14.5 - Math.pow(s, 3.2) * 4.4;
    const openR = 3.0 + Math.pow(Math.sin(s * Math.PI * 0.78), 0.78) * 19.2 + Math.pow(s, 2.4) * 3.8;
    const radial = (closedR * (1 - open) + openR * open) * (isOuter ? 1.08 : 0.88) * bloomScale;
    const arcSpan = (0.64 + Math.sin(s * Math.PI * 0.9) * 0.44) * widthFactor;

    const wRow: Vec3[] = [];
    const pRow: ProjectedPoint[] = [];

    for (let c = 0; c <= cols; c += 1) {
      const u = (c / cols) * 2 - 1;
      const cupIndent = (1 - u * u) * 3.4 * Math.sin(s * Math.PI) * bloomScale;
      const rimWave = Math.sin(u * 5.2 + petalIndex * 1.9) * 1.2 * Math.pow(s, 2) * bloomScale;
      const localAngle = baseAngle + u * arcSpan * 0.56;
      const rr = radial + cupIndent * 0.35;
      const h = (s * petalHeight) + rimWave - (u * u) * s * 2.2 * bloomScale;

      const local: Vec3 = {
        x: Math.cos(localAngle) * rr,
        y: h,
        z: Math.sin(localAngle) * rr,
      };
      const world = localToWorld(local, spec.head, frame, spec.scale);
      wRow.push(world);
      pRow.push(project3D(world, yaw, pitch));
    }

    worldGrid.push(wRow);
    grid.push(pRow);
  }

  // Approximate per-vertex normals for smooth 3D directional lighting
  const normalGrid: Vec3[][] = [];
  let sumZ = 0;
  let countZ = 0;

  for (let r = 0; r <= rows; r += 1) {
    const nRow: Vec3[] = [];
    for (let c = 0; c <= cols; c += 1) {
      const rPrev = Math.max(0, r - 1);
      const rNext = Math.min(rows, r + 1);
      const cPrev = Math.max(0, c - 1);
      const cNext = Math.min(cols, c + 1);
      const ds = sub(worldGrid[rNext][c], worldGrid[rPrev][c]);
      const du = sub(worldGrid[r][cNext], worldGrid[r][cPrev]);
      let n = normalize(cross(du, ds));
      // Ensure normal faces outward from tulip center axis
      const centerWorld = spec.head;
      const outDir = sub(worldGrid[r][c], centerWorld);
      if (dot(n, outDir) < 0) {
        n = scaleVec(n, -1);
      }
      nRow.push(n);
      sumZ += grid[r][c].z;
      countZ += 1;
    }
    normalGrid.push(nRow);
  }

  return {
    sortZ: sumZ / Math.max(1, countZ),
    isOuter,
    petalIndex,
    shade,
    grid,
    normalGrid,
  };
}

function drawFuzzyTulipPetal(
  ctx: CanvasRenderingContext2D,
  petal: PetalSurface,
  tulipId: number
) {
  const { grid, normalGrid, shade, isOuter, petalIndex } = petal;
  const paleRgb = hexToRgb(shade.pale);
  const mainRgb = hexToRgb(shade.main);
  const deepRgb = hexToRgb(shade.deep);
  const heartRgb = hexToRgb(shade.heart);
  const rimRgb = hexToRgb(shade.rim);
  const rows = grid.length - 1;
  const cols = grid[0].length - 1;

  ctx.save();

  // 1. Shaded 3D petal body with directional key + rim lighting & cup AO
  for (let r = 0; r < rows; r += 1) {
    const s = (r + 0.5) / rows;
    for (let c = 0; c < cols; c += 1) {
      const u = ((c + 0.5) / cols) * 2 - 1;
      const p00 = grid[r][c];
      const p10 = grid[r][c + 1];
      const p11 = grid[r + 1][c + 1];
      const p01 = grid[r + 1][c];
      const n = normalGrid[r][c];

      const key = clamp01(dot(n, KEY_LIGHT) * 0.58 + 0.48);
      const rim = Math.pow(clamp01(dot(n, RIM_LIGHT)), 2.2) * 0.35;
      const heartMask = Math.exp(-Math.pow(u / (0.48 + 0.2 * s), 2)) * smoothstep(0.95, 0.25, s);
      const flame = smoothstep(0.75, 0.15, Math.abs(u)) * (0.4 + 0.6 * s);
      const vein = Math.pow(0.5 + 0.5 * Math.cos(u * 13 + Math.sin(s * 5 + petalIndex)), 2);

      let color = mixRgb(paleRgb, mainRgb, 0.35 + 0.65 * flame);
      color = mixRgb(color, deepRgb, clamp01(0.58 * heartMask + 0.22 * vein * (1 - key)));
      color = mixRgb(color, heartRgb, clamp01(smoothstep(0.24, 0.0, s) * 0.68));
      if (!isOuter) {
        color = mixRgb(color, heartRgb, 0.18);
      }

      // Apply directional lighting
      const shadeFactor = 0.56 + key * 0.56;
      color = {
        r: color.r * shadeFactor,
        g: color.g * shadeFactor,
        b: color.b * shadeFactor,
      };
      // Subtle pale velvety upper rim & warm rim bounce
      const edgeHighlight = smoothstep(0.68, 0.98, Math.abs(u)) * 0.28 + smoothstep(0.72, 1.0, s) * 0.24;
      color = mixRgb(color, rimRgb, clamp01(edgeHighlight * key + rim * 0.5));

      ctx.fillStyle = rgbToCss(color);
      ctx.beginPath();
      ctx.moveTo(p00.x, p00.y);
      ctx.lineTo(p10.x, p10.y);
      ctx.lineTo(p11.x, p11.y);
      ctx.lineTo(p01.x, p01.y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 2. Dense plush chenille micro-fibers scattered organically across the petal
  ctx.lineCap = "round";
  for (let c = 0; c <= cols; c += 1) {
    const u = (c / cols) * 2 - 1;
    const isEdge = c === 0 || c === cols;
    for (let r = 0; r < rows; r += 1) {
      const seed = tulipId * 313 + petalIndex * 53 + r * 17 + c * 11;
      const n1 = seededNoise(seed);
      const n2 = seededNoise(seed + 79);
      const n3 = seededNoise(seed + 131);
      const n4 = seededNoise(seed + 211);

      const pBase = grid[r][c];
      const pNext = grid[r + 1][c];
      let px = pBase.x;
      let py = pBase.y;

      if (!isEdge) {
        const cNeighbor = c < cols ? c + 1 : c - 1;
        const pRight = grid[r][cNeighbor];
        const jU = (n3 - 0.5) * 0.72;
        const jS = (n4 - 0.5) * 0.55;
        px += (pRight.x - pBase.x) * jU + (pNext.x - pBase.x) * jS;
        py += (pRight.y - pBase.y) * jU + (pNext.y - pBase.y) * jS;
      }

      const dx = pNext.x - pBase.x;
      const dy = pNext.y - pBase.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const nLight = clamp01(dot(normalGrid[r][c], KEY_LIGHT) * 0.55 + 0.5);

      const tuftLen = (isEdge ? 3.2 + n1 * 2.2 : 2.1 + n1 * 1.8) * pBase.scale;
      const tilt = (n2 - 0.5) * 0.9;
      const fx = nx * Math.cos(tilt) - ny * Math.sin(tilt);
      const fy = nx * Math.sin(tilt) + ny * Math.cos(tilt);

      const fiberColor = isEdge
        ? mixRgb(mainRgb, rimRgb, 0.35 + nLight * 0.45)
        : mixRgb(deepRgb, paleRgb, 0.25 + nLight * 0.55 - Math.abs(u) * 0.12);

      ctx.strokeStyle = rgbToCss(fiberColor, isEdge ? 0.92 : 0.48);
      ctx.lineWidth = isEdge ? 1.15 : 0.95;
      ctx.beginPath();
      ctx.moveTo(px - fx * tuftLen * 0.45, py - fy * tuftLen * 0.45);
      ctx.lineTo(px + fx * tuftLen, py + fy * tuftLen);
      ctx.stroke();
    }
  }

  // 3. Plush fuzzy bristles along the curved top lip of the petal
  for (let c = 0; c < cols; c += 1) {
    const pA = grid[rows][c];
    const pB = grid[rows][c + 1];
    const steps = 4;
    for (let k = 0; k <= steps; k += 1) {
      const t = k / steps;
      const px = pA.x + (pB.x - pA.x) * t;
      const py = pA.y + (pB.y - pA.y) * t;
      const dx = pB.x - pA.x;
      const dy = pB.y - pA.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = dy / len;
      const ny = -dx / len;
      const n1 = seededNoise(tulipId * 509 + petalIndex * 41 + c * 19 + k * 7);
      const tuft = (2.8 + n1 * 2.1) * pA.scale;
      ctx.strokeStyle = rgbToCss(mixRgb(paleRgb, rimRgb, 0.55 + n1 * 0.35), 0.92);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(px - nx * 1.1, py - ny * 1.1);
      ctx.lineTo(px + nx * tuft, py + ny * tuft);
      ctx.stroke();
    }
  }

  // 4. Subtle twisted fuzzy-wire core trace along outer petal contour
  ctx.strokeStyle = shade.core;
  ctx.globalAlpha = 0.34;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(grid[0][0].x, grid[0][0].y);
  for (let r = 1; r <= rows; r += 1) ctx.lineTo(grid[r][0].x, grid[r][0].y);
  for (let c = 1; c <= cols; c += 1) ctx.lineTo(grid[rows][c].x, grid[rows][c].y);
  for (let r = rows - 1; r >= 0; r -= 1) ctx.lineTo(grid[r][cols].x, grid[r][cols].y);
  ctx.stroke();

  // 5. Tiny soft velvet/dew specular glint on upper sunlit petals
  if (isOuter && (petalIndex === 2 || petalIndex === 4)) {
    const dewPt = grid[rows - 2][2];
    const dewLight = dot(normalGrid[rows - 2][2], KEY_LIGHT);
    if (dewLight > 0.1) {
      ctx.globalAlpha = Math.min(0.85, dewLight * 0.88);
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(dewPt.x, dewPt.y, 1.55 * dewPt.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawTulipBloom(
  ctx: CanvasRenderingContext2D,
  spec: TulipSpec,
  progress: number,
  yaw: number,
  pitch: number,
  palette: BouquetPalette
) {
  if (progress <= 0.02) return;
  const bloomEase = easeOutCubic(progress);
  const frame = buildTulipFrame(spec.tiltX, spec.tiltZ, 0);
  const shade = spec.shade === "A" ? palette.tulipA : palette.tulipB;
  const petals: PetalSurface[] = [];

  for (let i = 0; i < 6; i += 1) {
    petals.push(
      buildPetalSurface(
        spec,
        frame,
        i,
        0.35 + bloomEase * 0.65,
        0.42 + bloomEase * 0.58,
        yaw,
        pitch,
        shade
      )
    );
  }

  // Painter's algorithm: farthest 3D petal drawn first
  petals.sort((a, b) => a.sortZ - b.sortZ);
  for (const petal of petals) {
    drawFuzzyTulipPetal(ctx, petal, spec.id);
  }
}

function drawPaperWeave(
  ctx: CanvasRenderingContext2D,
  color: string,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  step: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let y = yMin; y <= yMax; y += step) {
    ctx.moveTo(xMin, y);
    ctx.lineTo(xMax, y + 6);
  }
  for (let x = xMin; x <= xMax; x += step * 1.4) {
    ctx.moveTo(x, yMin);
    ctx.lineTo(x - 8, yMax);
  }
  ctx.stroke();
  ctx.restore();
}

function drawPaperWrapBack(
  ctx: CanvasRenderingContext2D,
  progress: number,
  yaw: number,
  pitch: number,
  palette: BouquetPalette
) {
  if (progress <= 0.02) return;
  const pScale = easeOutCubic(progress);
  const shiftX = Math.sin(yaw) * 6;
  const shiftY = Math.sin(pitch) * 3;
  const cx = CENTER_X + shiftX;
  const topY = CENTER_Y - 76 + shiftY;
  const bottomY = CENTER_Y + 132 + shiftY;

  ctx.save();
  ctx.globalAlpha = clamp01(pScale * 1.15);

  const grad = ctx.createLinearGradient(cx - 105, topY, cx + 105, bottomY);
  grad.addColorStop(0, palette.paperLight);
  grad.addColorStop(0.5, palette.paperInside);
  grad.addColorStop(1, palette.paperShadow);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - 96, topY + 10);
  ctx.quadraticCurveTo(cx - 34, topY - 22, cx + 4, topY - 10);
  ctx.quadraticCurveTo(cx + 42, topY - 24, cx + 98, topY + 14);
  ctx.lineTo(cx + 22, bottomY - 58);
  ctx.lineTo(cx, bottomY);
  ctx.lineTo(cx - 24, bottomY - 58);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = palette.paperCrease;
  ctx.globalAlpha = 0.25 * pScale;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.save();
  ctx.globalAlpha = clamp01(pScale * 1.15);
  ctx.clip();
  drawPaperWeave(ctx, palette.paperWeave, cx - 108, cx + 108, topY - 26, bottomY, 8);
  ctx.restore();
  ctx.restore();
}

function drawPaperWrapFront(
  ctx: CanvasRenderingContext2D,
  progress: number,
  yaw: number,
  pitch: number,
  palette: BouquetPalette
) {
  if (progress <= 0.02) return;
  const pScale = easeOutCubic(progress);
  const shiftX = Math.sin(yaw) * 10;
  const shiftY = Math.sin(pitch) * 4;
  const cx = CENTER_X + shiftX;
  const waistY = CENTER_Y + 72 + shiftY;
  const bottomY = CENTER_Y + 138 + shiftY;

  ctx.save();
  ctx.globalAlpha = clamp01(pScale * 1.12);

  // Left folded kraft/linen panel (catches upper-left key light)
  const leftGrad = ctx.createLinearGradient(cx - 90, waistY - 82, cx + 18, bottomY);
  leftGrad.addColorStop(0, palette.paperLight);
  leftGrad.addColorStop(0.6, palette.paperMid);
  leftGrad.addColorStop(1, palette.paperShadow);

  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 88, waistY - 84);
  ctx.quadraticCurveTo(cx - 46, waistY - 56, cx + 12, waistY - 12);
  ctx.lineTo(cx + 18, bottomY - 16);
  ctx.quadraticCurveTo(cx - 4, bottomY + 2, cx - 22, bottomY - 8);
  ctx.lineTo(cx - 18, waistY + 4);
  ctx.quadraticCurveTo(cx - 56, waistY - 36, cx - 88, waistY - 84);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  drawPaperWeave(ctx, palette.paperWeave, cx - 96, cx + 26, waistY - 88, bottomY, 7);
  ctx.restore();

  // Right overlapping folded panel (deeper warm shadow)
  const rightGrad = ctx.createLinearGradient(cx - 12, waistY - 12, cx + 92, bottomY);
  rightGrad.addColorStop(0, palette.paperMid);
  rightGrad.addColorStop(0.55, palette.paperShadow);
  rightGrad.addColorStop(1, palette.paperInside);

  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(cx + 88, waistY - 80);
  ctx.quadraticCurveTo(cx + 46, waistY - 52, cx - 10, waistY - 8);
  ctx.lineTo(cx - 24, bottomY - 6);
  ctx.quadraticCurveTo(cx + 2, bottomY + 4, cx + 24, bottomY - 10);
  ctx.lineTo(cx + 18, waistY + 4);
  ctx.quadraticCurveTo(cx + 56, waistY - 32, cx + 88, waistY - 80);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  drawPaperWeave(ctx, palette.paperWeave, cx - 28, cx + 94, waistY - 84, bottomY, 7);
  ctx.restore();

  // Crisp sunlit rim along top front V-fold creases
  ctx.strokeStyle = palette.paperLight;
  ctx.globalAlpha = 0.52 * pScale;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(cx - 86, waistY - 82);
  ctx.quadraticCurveTo(cx - 44, waistY - 54, cx + 6, waistY - 12);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 86, waistY - 78);
  ctx.quadraticCurveTo(cx + 44, waistY - 50, cx - 8, waistY - 10);
  ctx.stroke();

  ctx.restore();
}

function drawSatinRibbonBow(
  ctx: CanvasRenderingContext2D,
  progress: number,
  yaw: number,
  pitch: number,
  palette: BouquetPalette
) {
  if (progress <= 0.02) return;
  const p = easeOutCubic(progress);
  const cx = CENTER_X + Math.sin(yaw) * 11;
  const cy = CENTER_Y + 72 + Math.sin(pitch) * 4;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(0.65 + p * 0.35, 0.65 + p * 0.35);
  ctx.globalAlpha = clamp01(p * 1.15);

  // Soft cast shadow under bow onto the paper wrap
  ctx.fillStyle = "rgba(30, 18, 12, 0.16)";
  ctx.beginPath();
  ctx.ellipse(2, 6, 36, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wrapped waist band
  const bandGrad = ctx.createLinearGradient(-22, -4, 22, 6);
  bandGrad.addColorStop(0, palette.ribbonShadow);
  bandGrad.addColorStop(0.45, palette.ribbonLight);
  bandGrad.addColorStop(1, palette.ribbonShadow);
  ctx.fillStyle = bandGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0.5, 21, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flowing notched tails (kept clean — no baked monogram seal)
  const tailGrad = ctx.createLinearGradient(-22, 6, 26, 46);
  tailGrad.addColorStop(0, palette.ribbonLight);
  tailGrad.addColorStop(0.55, palette.ribbonMain);
  tailGrad.addColorStop(1, palette.ribbonShadow);
  ctx.fillStyle = tailGrad;

  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.quadraticCurveTo(-18, 22, -26, 44);
  ctx.lineTo(-17, 39);
  ctx.lineTo(-12, 47);
  ctx.quadraticCurveTo(-6, 26, 2, 6);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(4, 4);
  ctx.quadraticCurveTo(18, 24, 28, 45);
  ctx.lineTo(18, 40);
  ctx.lineTo(13, 48);
  ctx.quadraticCurveTo(6, 26, -2, 6);
  ctx.closePath();
  ctx.fill();

  // Left sculpted satin loop
  const leftLoopGrad = ctx.createLinearGradient(-42, -16, -2, 12);
  leftLoopGrad.addColorStop(0, palette.ribbonLight);
  leftLoopGrad.addColorStop(0.6, palette.ribbonMain);
  leftLoopGrad.addColorStop(1, palette.ribbonShadow);
  ctx.fillStyle = leftLoopGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-18, -22, -46, -18, -42, 3);
  ctx.bezierCurveTo(-39, 17, -14, 14, 0, 2);
  ctx.closePath();
  ctx.fill();

  // Right sculpted satin loop
  const rightLoopGrad = ctx.createLinearGradient(0, -14, 42, 14);
  rightLoopGrad.addColorStop(0, palette.ribbonMain);
  rightLoopGrad.addColorStop(0.5, palette.ribbonLight);
  rightLoopGrad.addColorStop(1, palette.ribbonShadow);
  ctx.fillStyle = rightLoopGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(18, -22, 46, -18, 42, 3);
  ctx.bezierCurveTo(39, 17, 14, 14, 0, 2);
  ctx.closePath();
  ctx.fill();

  // Subtle loop crease folds
  ctx.strokeStyle = palette.ribbonShadow;
  ctx.globalAlpha = 0.45 * p;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.quadraticCurveTo(-20, -2, -30, 1);
  ctx.moveTo(4, 0);
  ctx.quadraticCurveTo(20, -2, 30, 1);
  ctx.stroke();

  // Clean center satin knot
  ctx.globalAlpha = clamp01(p * 1.15);
  const knotGrad = ctx.createRadialGradient(-2, -3, 1, 0, 0, 9.5);
  knotGrad.addColorStop(0, palette.ribbonLight);
  knotGrad.addColorStop(0.6, palette.ribbonMain);
  knotGrad.addColorStop(1, palette.ribbonShadow);
  ctx.fillStyle = knotGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8.2, 7.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function renderFuzzyWireBouquet(
  ctx: CanvasRenderingContext2D,
  theme: CardTheme,
  state: RenderState
): void {
  const palette = BOUQUET_PALETTES[theme];
  const progress = clamp01(state.progress);
  const tiltX = Math.max(-1, Math.min(1, state.tiltX));
  const tiltY = Math.max(-1, Math.min(1, state.tiltY));

  const yaw = tiltX * 0.16;
  const pitch = tiltY * 0.11;

  ctx.clearRect(0, 0, BOUQUET_LOGICAL_WIDTH, BOUQUET_LOGICAL_HEIGHT);

  // 1. Diagonal warm light rays behind bouquet
  drawLightRays(ctx, palette, easeOutCubic(progress / 0.6));

  // 2. Back vintage kraft/linen paper wrap cone
  drawPaperWrapBack(ctx, (progress - 0.02) / 0.42, yaw, pitch, palette);

  // 3. Stems (drawn in back-to-front order)
  for (const spec of TULIP_SPECS) {
    drawFuzzyStem(ctx, spec, (progress - 0.05) / 0.4, yaw, pitch, palette);
  }

  // 4. Back leaves & filler buds behind tulips
  for (let i = 0; i < 2; i += 1) {
    const leaf = LEAF_SPECS[i];
    drawFuzzyLeaf(ctx, leaf, (progress - leaf.delay) / 0.4, yaw, pitch, palette);
  }
  for (let i = 0; i < 6; i += 1) {
    const filler = FILLER_SPECS[i];
    drawFillerBud(ctx, filler, (progress - filler.delay) / 0.34, yaw, pitch, palette);
  }

  // 5. Z-sorted 3D fuzzy-wire tulips
  const sortedTulips = [...TULIP_SPECS].sort((a, b) => {
    const za = transformCamera(a.head, yaw, pitch).z;
    const zb = transformCamera(b.head, yaw, pitch).z;
    return za - zb;
  });
  for (const spec of sortedTulips) {
    drawTulipBloom(ctx, spec, (progress - spec.delay) / 0.46, yaw, pitch, palette);
  }

  // 6. Front fuzzy leaves & baby's-breath filler buds
  for (let i = 2; i < LEAF_SPECS.length; i += 1) {
    const leaf = LEAF_SPECS[i];
    drawFuzzyLeaf(ctx, leaf, (progress - leaf.delay) / 0.4, yaw, pitch, palette);
  }
  for (let i = 6; i < FILLER_SPECS.length; i += 1) {
    const filler = FILLER_SPECS[i];
    drawFillerBud(ctx, filler, (progress - filler.delay) / 0.34, yaw, pitch, palette);
  }

  // 7. Front overlapping paper cone folds
  drawPaperWrapFront(ctx, (progress - 0.14) / 0.42, yaw, pitch, palette);

  // 8. Clean satin ribbon bow (no baked seal)
  drawSatinRibbonBow(ctx, (progress - 0.56) / 0.38, yaw, pitch, palette);
}
