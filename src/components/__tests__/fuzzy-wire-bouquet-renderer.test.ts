import { describe, expect, it, vi } from "vitest";
import type { CardTheme } from "@/modules/cards/domain/types";
import {
  BOUQUET_LOGICAL_HEIGHT,
  BOUQUET_LOGICAL_WIDTH,
  BOUQUET_PALETTES,
  renderFuzzyWireBouquet,
} from "@/components/fuzzy-wire-bouquet-renderer";

interface MockCanvasTracker {
  ctx: CanvasRenderingContext2D;
  drawCalls: number;
  invalidNumbers: string[];
}

function createMockContext(): MockCanvasTracker {
  const tracker: MockCanvasTracker = {
    ctx: null as unknown as CanvasRenderingContext2D,
    drawCalls: 0,
    invalidNumbers: [],
  };

  function checkFinite(name: string, args: unknown[]) {
    for (const arg of args) {
      if (typeof arg === "number" && !Number.isFinite(arg)) {
        tracker.invalidNumbers.push(`${name}(${args.join(", ")})`);
      }
    }
  }

  const fakeGradient = {
    addColorStop: vi.fn((_offset: number, _color: string) => {}),
  };

  const mock = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    globalAlpha: 1,
    save: vi.fn(),
    restore: vi.fn(),
    clearRect: vi.fn((...args: number[]) => checkFinite("clearRect", args)),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    clip: vi.fn(),
    translate: vi.fn((...args: number[]) => checkFinite("translate", args)),
    scale: vi.fn((...args: number[]) => checkFinite("scale", args)),
    moveTo: vi.fn((...args: number[]) => checkFinite("moveTo", args)),
    lineTo: vi.fn((...args: number[]) => checkFinite("lineTo", args)),
    quadraticCurveTo: vi.fn((...args: number[]) => checkFinite("quadraticCurveTo", args)),
    bezierCurveTo: vi.fn((...args: number[]) => checkFinite("bezierCurveTo", args)),
    arc: vi.fn((...args: number[]) => checkFinite("arc", args)),
    ellipse: vi.fn((...args: number[]) => checkFinite("ellipse", args)),
    fill: vi.fn(() => {
      tracker.drawCalls += 1;
    }),
    stroke: vi.fn(() => {
      tracker.drawCalls += 1;
    }),
    createLinearGradient: vi.fn((...args: number[]) => {
      checkFinite("createLinearGradient", args);
      return fakeGradient;
    }),
    createRadialGradient: vi.fn((...args: number[]) => {
      checkFinite("createRadialGradient", args);
      return fakeGradient;
    }),
  };

  tracker.ctx = mock as unknown as CanvasRenderingContext2D;
  return tracker;
}

describe("fuzzy-wire-bouquet-renderer", () => {
  const themes: CardTheme[] = ["cream", "blush", "noir"];

  it("defines complete palettes for all card themes", () => {
    for (const theme of themes) {
      const palette = BOUQUET_PALETTES[theme];
      expect(palette).toBeDefined();
      expect(palette.tulipA.main).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(palette.tulipB.main).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(palette.paperMid).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(palette.ribbonMain).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
    expect(BOUQUET_LOGICAL_WIDTH).toBe(300);
    expect(BOUQUET_LOGICAL_HEIGHT).toBe(340);
  });

  it("renders every theme without NaN coordinates or errors across progress and tilt extremes", () => {
    const states = [
      { progress: 0, timeMs: 0, tiltX: 0, tiltY: 0 },
      { progress: 0.5, timeMs: 1200, tiltX: -1, tiltY: 1 },
      { progress: 1, timeMs: 4200, tiltX: 1, tiltY: -1 },
    ];

    for (const theme of themes) {
      for (const state of states) {
        const tracker = createMockContext();
        expect(() => renderFuzzyWireBouquet(tracker.ctx, theme, state)).not.toThrow();
        expect(tracker.invalidNumbers).toEqual([]);
        if (state.progress > 0) {
          expect(tracker.drawCalls).toBeGreaterThan(80);
        }
      }
    }
  });
});
