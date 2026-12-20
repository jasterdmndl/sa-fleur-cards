"use client";

import type { CSSProperties } from "react";
import type { CardTheme } from "@/modules/cards/domain/types";

interface UnwrapCurtainProps {
  active: boolean;
  theme: CardTheme;
  monogram: string;
}

interface WrapperTheme {
  paperLeft: string;
  paperRight: string;
  crease: string;
  petalColors: [string, string, string];
}

const WRAPPER_THEMES: Record<CardTheme, WrapperTheme> = {
  cream: {
    paperLeft: "linear-gradient(125deg, #FBF4E7 0%, #EFE2C9 60%, #E7D5B4 100%)",
    paperRight: "linear-gradient(235deg, #FBF4E7 0%, #EFE2C9 60%, #E7D5B4 100%)",
    crease: "rgba(138, 109, 20, 0.14)",
    petalColors: ["#F2C6CE", "#F5DEB3", "#D4AF37"],
  },
  blush: {
    paperLeft: "linear-gradient(125deg, #FCF0F2 0%, #F1D9DE 60%, #E6C7CE 100%)",
    paperRight: "linear-gradient(235deg, #FCF0F2 0%, #F1D9DE 60%, #E6C7CE 100%)",
    crease: "rgba(149, 79, 91, 0.14)",
    petalColors: ["#EFA9B7", "#F7D4DC", "#B86B77"],
  },
  noir: {
    paperLeft: "linear-gradient(125deg, #27221D 0%, #1F1B17 60%, #171411 100%)",
    paperRight: "linear-gradient(235deg, #27221D 0%, #1F1B17 60%, #171411 100%)",
    crease: "rgba(223, 190, 90, 0.16)",
    petalColors: ["#D4AF37", "#E6C666", "#8F7328"],
  },
};

const SWEEP_PARTICLES = [
  { top: "16%", sx: -175, sy: -52, rot: -120, size: 13, delay: 480, colorIdx: 0, round: false },
  { top: "22%", sx: 185, sy: -60, rot: 135, size: 12, delay: 460, colorIdx: 1, round: false },
  { top: "28%", sx: -135, sy: -68, rot: -85, size: 7, delay: 540, colorIdx: 2, round: true },
  { top: "33%", sx: 195, sy: -26, rot: 95, size: 14, delay: 500, colorIdx: 0, round: false },
  { top: "39%", sx: -205, sy: -14, rot: -145, size: 12, delay: 470, colorIdx: 1, round: false },
  { top: "44%", sx: 155, sy: 14, rot: 120, size: 7, delay: 550, colorIdx: 2, round: true },
  { top: "49%", sx: -165, sy: 22, rot: -95, size: 13, delay: 490, colorIdx: 0, round: false },
  { top: "53%", sx: 190, sy: 30, rot: 150, size: 11, delay: 475, colorIdx: 1, round: false },
  { top: "58%", sx: -145, sy: 48, rot: -125, size: 8, delay: 560, colorIdx: 2, round: true },
  { top: "63%", sx: 170, sy: 52, rot: 110, size: 13, delay: 515, colorIdx: 0, round: false },
  { top: "68%", sx: -180, sy: 38, rot: -105, size: 11, delay: 525, colorIdx: 1, round: false },
  { top: "73%", sx: 150, sy: 34, rot: 90, size: 7, delay: 575, colorIdx: 2, round: true },
  { top: "78%", sx: -125, sy: 62, rot: -115, size: 12, delay: 495, colorIdx: 0, round: false },
  { top: "82%", sx: 130, sy: 58, rot: 130, size: 10, delay: 535, colorIdx: 1, round: false },
  { top: "41%", sx: -110, sy: -42, rot: -70, size: 6, delay: 590, colorIdx: 2, round: true },
  { top: "60%", sx: 115, sy: -36, rot: 80, size: 6, delay: 600, colorIdx: 2, round: true },
] as const;

export function UnwrapCurtain({ active, theme, monogram }: UnwrapCurtainProps) {
  if (!active) return null;

  const wrapper = WRAPPER_THEMES[theme];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
      style={{ perspective: "1400px" }}
    >
      {/* Left textured boutique wrapping paper fold */}
      <div
        className="unwrap-panel-left absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r"
        style={{
          background: wrapper.paperLeft,
          borderColor: "var(--card-accent)",
          boxShadow: "14px 0 42px rgba(44, 44, 44, 0.18)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(135deg, transparent 42%, ${wrapper.crease} 43%, transparent 45%), linear-gradient(45deg, transparent 58%, ${wrapper.crease} 59%, transparent 61%)`,
          }}
        />
      </div>

      {/* Right textured boutique wrapping paper fold */}
      <div
        className="unwrap-panel-right absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l"
        style={{
          background: wrapper.paperRight,
          borderColor: "var(--card-accent)",
          boxShadow: "-14px 0 42px rgba(44, 44, 44, 0.18)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(225deg, transparent 42%, ${wrapper.crease} 43%, transparent 45%), linear-gradient(315deg, transparent 58%, ${wrapper.crease} 59%, transparent 61%)`,
          }}
        />
      </div>

      {/* Satin gold ribbon cross + bow + SA Fleur monogram seal */}
      <div className="unwrap-ribbon-fade fixed left-1/2 top-1/2 z-50 h-full w-full">
        {/* Horizontal satin ribbon */}
        <div
          className="absolute inset-x-0 top-1/2 h-5 -translate-y-1/2 shadow-[0_4px_14px_rgba(120,88,16,0.22)]"
          style={{
            background: "linear-gradient(180deg, #B89024 0%, #EBD078 48%, #B89024 100%)",
          }}
        />
        {/* Vertical satin ribbon */}
        <div
          className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 shadow-[0_4px_14px_rgba(120,88,16,0.22)]"
          style={{
            background: "linear-gradient(90deg, #B89024 0%, #EBD078 48%, #B89024 100%)",
          }}
        />

        {/* Center ribbon bow + stamped gold monogram */}
        <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
          <svg
            width="136"
            height="88"
            viewBox="0 0 136 88"
            className="drop-shadow-[0_6px_14px_rgba(110,80,14,0.3)]"
          >
            <path
              d="M68 44 C46 14, 10 10, 12 36 C14 58, 46 56, 68 44 Z"
              fill="#DFBE5A"
              stroke="#A37E18"
              strokeWidth="2"
            />
            <path
              d="M68 44 C90 14, 126 10, 124 36 C122 58, 90 56, 68 44 Z"
              fill="#DFBE5A"
              stroke="#A37E18"
              strokeWidth="2"
            />
            <path
              d="M68 44 L44 82 L58 76 L68 50 Z"
              fill="#C79F2E"
              stroke="#A37E18"
              strokeWidth="1.6"
            />
            <path
              d="M68 44 L92 82 L78 76 L68 50 Z"
              fill="#C79F2E"
              stroke="#A37E18"
              strokeWidth="1.6"
            />
          </svg>
          <span className="absolute left-1/2 top-[44px] flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#a8841f] bg-[radial-gradient(circle_at_32%_28%,#f2d87f_0%,#d4af37_48%,#9f7b18_100%)] font-[family-name:var(--font-heading)] text-[11px] font-bold tracking-wider text-[#241c05] shadow-[0_6px_16px_rgba(115,85,12,0.36)]">
            {monogram}
          </span>
        </div>
      </div>

      {/* Soft petals & gold sparkles sweeping outward as the wrapper opens */}
      {SWEEP_PARTICLES.map((p, index) => {
        const style = {
          top: p.top,
          left: "50%",
          "--sx": `${p.sx}px`,
          "--sy": `${p.sy}px`,
          "--srot": `${p.rot}deg`,
          "--sdelay": `${p.delay}ms`,
          width: `${p.size}px`,
          height: p.round ? `${p.size}px` : `${Math.round(p.size * 0.72)}px`,
          backgroundColor: wrapper.petalColors[p.colorIdx],
          borderRadius: p.round ? "9999px" : "70% 30% 70% 30%",
        } as CSSProperties;

        return (
          <span
            key={index}
            style={style}
            className="unwrap-petal-sweep absolute -translate-x-1/2"
          />
        );
      })}
    </div>
  );
}
