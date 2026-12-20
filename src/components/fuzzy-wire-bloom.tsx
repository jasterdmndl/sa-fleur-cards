"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { CardTheme } from "@/modules/cards/domain/types";

interface FuzzyWireBloomProps {
  theme: CardTheme;
}

interface Point {
  x: number;
  y: number;
}

interface FuzzyPalette {
  stem: string;
  stemShadow: string;
  stemCore: string;
  petalA: string;
  petalAShadow: string;
  petalACore: string;
  petalB: string;
  petalBShadow: string;
  petalBCore: string;
  center: string;
  centerShadow: string;
  centerCore: string;
  mote: string;
  driftPetal: string;
}

const FUZZY_PALETTES: Record<CardTheme, FuzzyPalette> = {
  cream: {
    stem: "#7E9462",
    stemShadow: "#5C6E44",
    stemCore: "#495834",
    petalA: "#F2B6C4",
    petalAShadow: "#D88EA1",
    petalACore: "#C47589",
    petalB: "#F6DFAC",
    petalBShadow: "#D8B978",
    petalBCore: "#BA9854",
    center: "#E3B847",
    centerShadow: "#B68A1E",
    centerCore: "#8C6810",
    mote: "#D4AF37",
    driftPetal: "#F2B6C4",
  },
  blush: {
    stem: "#7B9167",
    stemShadow: "#586A48",
    stemCore: "#445436",
    petalA: "#EE9FB2",
    petalAShadow: "#CC7489",
    petalACore: "#B25B70",
    petalB: "#F9E2E8",
    petalBShadow: "#DFB8C2",
    petalBCore: "#C695A1",
    center: "#E6BC5A",
    centerShadow: "#B88E2A",
    centerCore: "#8E6A14",
    mote: "#B86B77",
    driftPetal: "#EE9FB2",
  },
  noir: {
    stem: "#8EA474",
    stemShadow: "#61724D",
    stemCore: "#465437",
    petalA: "#DFBE5A",
    petalAShadow: "#B08D2B",
    petalACore: "#856718",
    petalB: "#CFA75C",
    petalBShadow: "#9B7635",
    petalBCore: "#705320",
    center: "#F5DC8B",
    centerShadow: "#C8A43E",
    centerCore: "#94731C",
    mote: "#E6C666",
    driftPetal: "#DFBE5A",
  },
};

const FLOATING_MOTES = [
  { kind: "petal", left: "12%", top: "36%", size: 10, dx: -16, rot: -32, dur: 5.2, delay: 0.2 },
  { kind: "mote", left: "24%", top: "20%", size: 5, dx: 12, rot: 0, dur: 4.4, delay: 0.8 },
  { kind: "petal", left: "80%", top: "28%", size: 11, dx: 18, rot: 36, dur: 5.6, delay: 0.5 },
  { kind: "mote", left: "74%", top: "54%", size: 4, dx: -10, rot: 0, dur: 4.1, delay: 1.4 },
  { kind: "petal", left: "18%", top: "68%", size: 9, dx: -12, rot: 26, dur: 4.9, delay: 1.8 },
  { kind: "mote", left: "84%", top: "64%", size: 5, dx: 14, rot: 0, dur: 4.8, delay: 0.3 },
] as const;

const TAP_PUFF_PRESETS = [
  { px: -58, py: -48, rot: -120, size: 11, isSpark: false },
  { px: -22, py: -74, rot: 95, size: 7, isSpark: true },
  { px: 28, py: -70, rot: 130, size: 12, isSpark: false },
  { px: 62, py: -42, rot: 145, size: 10, isSpark: false },
  { px: -50, py: 12, rot: -90, size: 6, isSpark: true },
  { px: 54, py: 10, rot: 110, size: 11, isSpark: false },
] as const;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function buildStemPoints(): Point[] {
  const pts: Point[] = [];
  const steps = 64;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = 120 + Math.sin(t * Math.PI) * 5;
    const y = 242 - t * 150;
    pts.push({ x, y });
  }
  return pts;
}

function buildLeafLoopPoints(
  baseX: number,
  baseY: number,
  direction: -1 | 1,
  length: number,
  width: number
): Point[] {
  const pts: Point[] = [];
  const steps = 54;
  const angle = direction * 0.85 - Math.PI / 2;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const theta = t * Math.PI * 2;
    const localY = (1 - Math.cos(theta)) * 0.5 * length;
    const localX = Math.sin(theta) * width * Math.sin(t * Math.PI);
    const rx = localX * -sinA + localY * cosA;
    const ry = localX * cosA + localY * sinA;
    pts.push({ x: baseX + rx, y: baseY + ry });
  }
  return pts;
}

function buildPetalLoopPoints(
  cx: number,
  cy: number,
  angleRad: number,
  length: number,
  width: number
): Point[] {
  const pts: Point[] = [];
  const steps = 66;
  const dirX = Math.cos(angleRad);
  const dirY = Math.sin(angleRad);
  const perpX = -dirY;
  const perpY = dirX;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const theta = t * Math.PI * 2;
    // Teardrop chenille-stem loop that starts & twists back at center.
    const along = Math.pow(Math.sin(t * Math.PI), 0.85) * length;
    const across = Math.sin(theta) * width * Math.sin(t * Math.PI * 0.92);
    pts.push({
      x: cx + dirX * along + perpX * across,
      y: cy + dirY * along + perpY * across,
    });
  }
  return pts;
}

function buildSpiralPoints(cx: number, cy: number, maxRadius: number): Point[] {
  const pts: Point[] = [];
  const steps = 72;
  const turns = 2.6;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const r = t * maxRadius;
    pts.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    });
  }
  return pts;
}

interface StrandStyle {
  color: string;
  shadow: string;
  core: string;
  bristleRadius: number;
  seedBase: number;
}

function drawFuzzyStrand(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  progress: number,
  style: StrandStyle
) {
  if (progress <= 0 || points.length < 2) return;

  const limit = Math.max(1, Math.floor((points.length - 1) * clamp01(progress)));

  // 1. Plush chenille bristles along both sides of the wire
  ctx.lineCap = "round";
  for (let i = 0; i <= limit; i += 1) {
    const p = points[i];
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    const n1 = seededNoise(style.seedBase + i * 1.7);
    const n2 = seededNoise(style.seedBase + i * 2.9 + 50);
    const n3 = seededNoise(style.seedBase + i * 4.3 + 91);

    const sideA = style.bristleRadius * (0.72 + n1 * 0.55);
    const sideB = style.bristleRadius * (0.72 + n2 * 0.55);

    ctx.strokeStyle = i % 2 === 0 ? style.color : style.shadow;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(p.x - nx * sideA, p.y - ny * sideA);
    ctx.lineTo(p.x + nx * sideB, p.y + ny * sideB);
    ctx.stroke();

    // Soft secondary fuzz tuft for velvety volume
    ctx.strokeStyle = style.color;
    ctx.lineWidth = 1.2;
    const jitter = (n3 - 0.5) * 0.7;
    const jx = nx * Math.cos(jitter) - ny * Math.sin(jitter);
    const jy = nx * Math.sin(jitter) + ny * Math.cos(jitter);
    const tuft = style.bristleRadius * (0.65 + n3 * 0.45);
    ctx.beginPath();
    ctx.moveTo(p.x - jx * tuft, p.y - jy * tuft);
    ctx.lineTo(p.x + jx * tuft, p.y + jy * tuft);
    ctx.stroke();
  }

  // 2. Subtle twisted inner wire core
  ctx.strokeStyle = style.core;
  ctx.lineWidth = 1.15;
  ctx.globalAlpha = 0.58;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i <= limit; i += 1) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

const STEM_POINTS = buildStemPoints();
const LEFT_LEAF_POINTS = buildLeafLoopPoints(122, 178, -1, 46, 20);
const RIGHT_LEAF_POINTS = buildLeafLoopPoints(122, 162, 1, 46, 20);
const PETAL_POINTS = Array.from({ length: 6 }, (_, i) =>
  buildPetalLoopPoints(120, 88, -Math.PI / 2 + i * ((Math.PI * 2) / 6), 56, 26)
);
const SPIRAL_POINTS = buildSpiralPoints(120, 88, 17);

export function FuzzyWireBloom({ theme }: FuzzyWireBloomProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const puffTimerRef = useRef<number | null>(null);
  const [tapKey, setTapKey] = useState(0);
  const [isBouncing, setIsBouncing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = FUZZY_PALETTES[theme];
    const width = 240;
    const height = 260;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    function renderAt(elapsedMs: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const stemProgress = easeOutCubic(elapsedMs / 580);
      drawFuzzyStrand(ctx, STEM_POINTS, stemProgress, {
        color: palette.stem,
        shadow: palette.stemShadow,
        core: palette.stemCore,
        bristleRadius: 5.2,
        seedBase: 10,
      });

      const leftLeafProgress = easeOutCubic((elapsedMs - 420) / 560);
      drawFuzzyStrand(ctx, LEFT_LEAF_POINTS, leftLeafProgress, {
        color: palette.stem,
        shadow: palette.stemShadow,
        core: palette.stemCore,
        bristleRadius: 4.8,
        seedBase: 120,
      });

      const rightLeafProgress = easeOutCubic((elapsedMs - 560) / 560);
      drawFuzzyStrand(ctx, RIGHT_LEAF_POINTS, rightLeafProgress, {
        color: palette.stem,
        shadow: palette.stemShadow,
        core: palette.stemCore,
        bristleRadius: 4.8,
        seedBase: 240,
      });

      for (let i = 0; i < PETAL_POINTS.length; i += 1) {
        const pProgress = easeOutCubic((elapsedMs - (920 + i * 165)) / 620);
        const isA = i % 2 === 0;
        drawFuzzyStrand(ctx, PETAL_POINTS[i], pProgress, {
          color: isA ? palette.petalA : palette.petalB,
          shadow: isA ? palette.petalAShadow : palette.petalBShadow,
          core: isA ? palette.petalACore : palette.petalBCore,
          bristleRadius: 6.2,
          seedBase: 400 + i * 140,
        });
      }

      const spiralProgress = easeOutCubic((elapsedMs - 1960) / 620);
      drawFuzzyStrand(ctx, SPIRAL_POINTS, spiralProgress, {
        color: palette.center,
        shadow: palette.centerShadow,
        core: palette.centerCore,
        bristleRadius: 5.4,
        seedBase: 1300,
      });
    }

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      renderAt(3000);
      return;
    }

    const totalMs = 2650;
    const startTime = performance.now();
    let rafId = 0;

    function tick(now: number) {
      const elapsed = now - startTime;
      renderAt(elapsed);
      if (elapsed < totalMs) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [theme]);

  useEffect(() => {
    return () => {
      if (puffTimerRef.current !== null) {
        window.clearTimeout(puffTimerRef.current);
      }
    };
  }, []);

  function handleFlowerTap() {
    setTapKey((prev) => prev + 1);
    setIsBouncing(false);
    window.requestAnimationFrame(() => {
      setIsBouncing(true);
    });
    if (puffTimerRef.current !== null) {
      window.clearTimeout(puffTimerRef.current);
    }
    puffTimerRef.current = window.setTimeout(() => {
      setIsBouncing(false);
    }, 1000);
  }

  const palette = FUZZY_PALETTES[theme];

  return (
    <div className="relative flex h-60 w-60 items-center justify-center sm:h-64 sm:w-64">
      {/* Ambient floating petals & gold motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
        {FLOATING_MOTES.map((mote, index) => (
          <span
            key={index}
            style={
              {
                left: mote.left,
                top: mote.top,
                "--drift-x": `${mote.dx}px`,
                "--drift-rot": `${mote.rot}deg`,
                "--drift-dur": `${mote.dur}s`,
                "--drift-delay": `${mote.delay}s`,
              } as CSSProperties
            }
            className="petal-drift absolute"
          >
            {mote.kind === "petal" ? (
              <span
                className="block rounded-[70%_30%_70%_30%]"
                style={{
                  width: `${mote.size}px`,
                  height: `${Math.round(mote.size * 0.7)}px`,
                  backgroundColor: palette.driftPetal,
                  opacity: 0.72,
                }}
              />
            ) : (
              <span
                className="block rounded-full"
                style={{
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  backgroundColor: palette.mote,
                  opacity: 0.68,
                }}
              />
            )}
          </span>
        ))}
      </div>

      {/* Tap petal puff burst */}
      {tapKey > 0 ? (
        <div
          key={tapKey}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[34%] z-30"
        >
          {TAP_PUFF_PRESETS.map((puff, index) => (
            <span
              key={index}
              className="tap-petal-puff absolute -translate-x-1/2 -translate-y-1/2"
              style={
                {
                  "--px": `${puff.px}px`,
                  "--py": `${puff.py}px`,
                  "--prot": `${puff.rot}deg`,
                  width: `${puff.size}px`,
                  height: puff.isSpark ? `${puff.size}px` : `${Math.round(puff.size * 0.72)}px`,
                  backgroundColor: puff.isSpark ? palette.mote : palette.driftPetal,
                  borderRadius: puff.isSpark ? "9999px" : "70% 30% 70% 30%",
                } as CSSProperties
              }
            />
          ))}
        </div>
      ) : null}

      <button
        type="button"
        onClick={handleFlowerTap}
        aria-label="Tap the fuzzy wire flower"
        className={`relative z-10 h-full w-full cursor-pointer rounded-full focus-visible:outline-offset-4 ${
          isBouncing ? "rough-tap-bounce" : "rough-flower-sway"
        }`}
      >
        <div className="rough-head-breathe relative flex h-full w-full items-center justify-center">
          <canvas
            ref={canvasRef}
            className="h-[260px] w-[240px]"
            aria-hidden="true"
          />
        </div>
      </button>
    </div>
  );
}
