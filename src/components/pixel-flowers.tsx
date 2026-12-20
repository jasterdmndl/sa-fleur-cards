"use client";

import type { CSSProperties } from "react";

interface PixelBlossomProps {
  color: string;
  centerColor?: string;
  size?: number;
  className?: string;
}

/** Crisp 7x7 pixel-art blossom SVG matching SA Fleur's pixel bouquet aesthetic. */
export function PixelBlossom({
  color,
  centerColor = "#F4D03F",
  size = 24,
  className = "",
}: PixelBlossomProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 7 7"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="0" width="3" height="2" fill={color} />
      <rect x="2" y="5" width="3" height="2" fill={color} />
      <rect x="0" y="2" width="2" height="3" fill={color} />
      <rect x="5" y="2" width="2" height="3" fill={color} />
      <rect x="2" y="2" width="3" height="3" fill={color} />
      <rect x="3" y="3" width="1" height="1" fill={centerColor} />
    </svg>
  );
}

/** Crisp 5x5 pixel-art sparkle SVG for tap-to-explode bursts. */
export function PixelSparkle({
  color = "#D4AF37",
  size = 16,
  className = "",
}: {
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 5 5"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="0" width="1" height="5" fill={color} />
      <rect x="0" y="2" width="5" height="1" fill={color} />
      <rect x="2" y="2" width="1" height="1" fill="#FFFDF9" />
    </svg>
  );
}

const BURST_PARTICLES = [
  { kind: "blossom", color: "#F2A7B8", center: "#F7DC6F", dx: -145, dy: -165, s: 1.2, rot: -180, dur: 820, delay: 0, size: 22 },
  { kind: "petal", color: "#F7C8D2", dx: -95, dy: -210, s: 1.0, rot: 140, dur: 780, delay: 20, size: 12 },
  { kind: "blossom", color: "#F7DC6F", center: "#A86C20", dx: -25, dy: -225, s: 1.15, rot: 120, dur: 850, delay: 10, size: 20 },
  { kind: "sparkle", color: "#D4AF37", dx: 45, dy: -210, s: 1.1, rot: 90, dur: 740, delay: 30, size: 16 },
  { kind: "blossom", color: "#8FBCE0", center: "#FFF5C0", dx: 115, dy: -185, s: 1.25, rot: 190, dur: 860, delay: 0, size: 22 },
  { kind: "petal", color: "#F2A7B8", dx: 160, dy: -125, s: 1.0, rot: -160, dur: 760, delay: 40, size: 14 },
  { kind: "blossom", color: "#E8B7D4", center: "#F7DC6F", dx: -175, dy: -80, s: 1.1, rot: -140, dur: 800, delay: 20, size: 20 },
  { kind: "sparkle", color: "#E8B84B", dx: -130, dy: -105, s: 1.0, rot: 180, dur: 690, delay: 40, size: 14 },
  { kind: "petal", color: "#8FBCE0", dx: 175, dy: -55, s: 1.0, rot: 200, dur: 810, delay: 15, size: 13 },
  { kind: "blossom", color: "#F5B8C6", center: "#FFF3B0", dx: -170, dy: 25, s: 1.05, rot: -120, dur: 790, delay: 35, size: 18 },
  { kind: "petal", color: "#9CC287", dx: -150, dy: 95, s: 1.0, rot: -210, dur: 780, delay: 25, size: 12 },
  { kind: "blossom", color: "#F7DC6F", center: "#B57B2A", dx: 165, dy: 45, s: 1.15, rot: 150, dur: 840, delay: 20, size: 20 },
  { kind: "petal", color: "#9CC287", dx: 135, dy: 115, s: 1.0, rot: 170, dur: 760, delay: 45, size: 12 },
  { kind: "sparkle", color: "#D4AF37", dx: -95, dy: 155, s: 1.1, rot: -90, dur: 720, delay: 30, size: 16 },
  { kind: "blossom", color: "#F2A7B8", center: "#F7DC6F", dx: -30, dy: 180, s: 1.1, rot: 165, dur: 830, delay: 10, size: 20 },
  { kind: "petal", color: "#F7C8D2", dx: 55, dy: 175, s: 1.0, rot: -135, dur: 770, delay: 25, size: 12 },
  { kind: "blossom", color: "#A9CCE3", center: "#FFF5C0", dx: 105, dy: 145, s: 1.05, rot: 195, dur: 810, delay: 35, size: 18 },
  { kind: "sparkle", color: "#D4AF37", dx: 10, dy: -140, s: 1.2, rot: 180, dur: 650, delay: 0, size: 18 },
  { kind: "petal", color: "#D4AF37", dx: -65, dy: -145, s: 0.9, rot: 220, dur: 680, delay: 15, size: 10 },
  { kind: "petal", color: "#D4AF37", dx: 80, dy: -130, s: 0.9, rot: -200, dur: 690, delay: 20, size: 10 },
  { kind: "blossom", color: "#FFF0F3", center: "#E58B9D", dx: -115, dy: 65, s: 0.95, rot: 110, dur: 740, delay: 50, size: 18 },
  { kind: "blossom", color: "#F9E79F", center: "#A86C20", dx: 110, dy: -20, s: 0.95, rot: -115, dur: 750, delay: 40, size: 18 },
  { kind: "sparkle", color: "#F2A7B8", dx: -75, dy: 10, s: 0.95, rot: 90, dur: 640, delay: 20, size: 14 },
  { kind: "sparkle", color: "#8FBCE0", dx: 70, dy: 65, s: 0.95, rot: -90, dur: 670, delay: 30, size: 14 },
] as const;

export function PixelBurst({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
    >
      {BURST_PARTICLES.map((particle, index) => {
        const style = {
          "--dx": `${particle.dx}px`,
          "--dy": `${particle.dy}px`,
          "--s": String(particle.s),
          "--rot": `${particle.rot}deg`,
          "--dur": `${particle.dur}ms`,
          "--delay": `${particle.delay}ms`,
        } as CSSProperties;

        return (
          <span
            key={index}
            style={style}
            className="petal-particle absolute flex items-center justify-center"
          >
            {particle.kind === "blossom" ? (
              <PixelBlossom
                color={particle.color}
                centerColor={particle.center}
                size={particle.size}
              />
            ) : particle.kind === "sparkle" ? (
              <PixelSparkle color={particle.color} size={particle.size} />
            ) : (
              <span
                className="block rounded-[2px]"
                style={{
                  width: particle.size,
                  height: Math.round(particle.size * 0.72),
                  backgroundColor: particle.color,
                }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}
