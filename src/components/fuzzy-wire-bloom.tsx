"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { CardTheme } from "@/modules/cards/domain/types";
import {
  BOUQUET_LOGICAL_HEIGHT,
  BOUQUET_LOGICAL_WIDTH,
  BOUQUET_PALETTES,
  renderFuzzyWireBouquet,
} from "@/components/fuzzy-wire-bouquet-renderer";

interface FuzzyWireBloomProps {
  theme: CardTheme;
}

const FLOATING_MOTES = [
  { kind: "petal", left: "8%", top: "30%", size: 10, dx: -16, rot: -32, dur: 5.2, delay: 0.2 },
  { kind: "mote", left: "22%", top: "14%", size: 5, dx: 12, rot: 0, dur: 4.4, delay: 0.8 },
  { kind: "petal", left: "84%", top: "24%", size: 11, dx: 18, rot: 36, dur: 5.6, delay: 0.5 },
  { kind: "mote", left: "78%", top: "52%", size: 4, dx: -10, rot: 0, dur: 4.1, delay: 1.4 },
  { kind: "petal", left: "14%", top: "64%", size: 9, dx: -12, rot: 26, dur: 4.9, delay: 1.8 },
  { kind: "mote", left: "88%", top: "62%", size: 5, dx: 14, rot: 0, dur: 4.8, delay: 0.3 },
] as const;

const TAP_PUFF_PRESETS = [
  { px: -68, py: -54, rot: -120, size: 11, isSpark: false },
  { px: -26, py: -82, rot: 95, size: 7, isSpark: true },
  { px: 32, py: -76, rot: 130, size: 12, isSpark: false },
  { px: 70, py: -46, rot: 145, size: 10, isSpark: false },
  { px: -58, py: 12, rot: -90, size: 6, isSpark: true },
  { px: 62, py: 10, rot: 110, size: 11, isSpark: false },
] as const;

const ENTRANCE_DURATION_MS = 2400;

export function FuzzyWireBloom({ theme }: FuzzyWireBloomProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const puffTimerRef = useRef<number | null>(null);
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const currentTiltRef = useRef({ x: 0, y: 0 });
  const wakeLoopRef = useRef<(() => void) | null>(null);
  const [tapKey, setTapKey] = useState(0);
  const [isBouncing, setIsBouncing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = BOUQUET_LOGICAL_WIDTH * dpr;
    canvas.height = BOUQUET_LOGICAL_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      renderFuzzyWireBouquet(ctx, theme, {
        progress: 1,
        timeMs: 0,
        tiltX: 0,
        tiltY: 0,
      });
      return;
    }

    const startTime = performance.now();
    let rafId = 0;
    let isLoopActive = false;

    function tick(now: number) {
      if (!ctx || document.hidden) {
        isLoopActive = false;
        return;
      }

      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / ENTRANCE_DURATION_MS);

      const cur = currentTiltRef.current;
      const tgt = targetTiltRef.current;
      cur.x += (tgt.x - cur.x) * 0.1;
      cur.y += (tgt.y - cur.y) * 0.1;

      const settled =
        progress >= 1 &&
        Math.abs(cur.x - tgt.x) < 0.002 &&
        Math.abs(cur.y - tgt.y) < 0.002;

      if (settled) {
        cur.x = tgt.x;
        cur.y = tgt.y;
      }

      renderFuzzyWireBouquet(ctx, theme, {
        progress,
        timeMs: elapsed,
        tiltX: cur.x,
        tiltY: cur.y,
      });

      if (settled) {
        isLoopActive = false;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (isLoopActive || document.hidden) return;
      isLoopActive = true;
      rafId = window.requestAnimationFrame(tick);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        isLoopActive = false;
        window.cancelAnimationFrame(rafId);
      } else {
        startLoop();
      }
    }

    wakeLoopRef.current = startLoop;
    startLoop();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      wakeLoopRef.current = null;
      isLoopActive = false;
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [theme]);

  useEffect(() => {
    return () => {
      if (puffTimerRef.current !== null) {
        window.clearTimeout(puffTimerRef.current);
      }
    };
  }, []);

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    targetTiltRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
    wakeLoopRef.current?.();
  }

  function handlePointerLeave() {
    targetTiltRef.current = { x: 0, y: 0 };
    wakeLoopRef.current?.();
  }

  function handleBouquetTap() {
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

  const palette = BOUQUET_PALETTES[theme];

  return (
    <div
      className="relative flex h-[300px] w-[270px] items-center justify-center sm:h-[330px] sm:w-[296px]"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Ambient floating petals & warm motes */}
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
          className="pointer-events-none absolute left-1/2 top-[32%] z-30"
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
        onClick={handleBouquetTap}
        aria-label="Tap the fuzzy wire tulip bouquet"
        className={`relative z-10 flex h-full w-full cursor-pointer items-center justify-center rounded-3xl focus-visible:outline-offset-4 ${
          isBouncing ? "rough-tap-bounce" : "rough-flower-sway"
        }`}
      >
        <div className="rough-head-breathe relative flex h-full w-full items-center justify-center">
          <canvas
            ref={canvasRef}
            className="h-full w-full object-contain"
            aria-hidden="true"
          />
        </div>
      </button>
    </div>
  );
}
