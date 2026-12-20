"use client";

import { useState } from "react";

interface PolaroidStackProps {
  photoUrls: string[];
  captions?: string[];
  recipientName: string;
}

const TILT_ANGLES = [-2.2, 2.4, -1.2];

export function PolaroidStack({
  photoUrls,
  captions = [],
  recipientName,
}: PolaroidStackProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (photoUrls.length === 0) return null;

  const hasMultiple = photoUrls.length > 1;

  function cyclePhoto() {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev + 1) % photoUrls.length);
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[300px]">
        <button
          type="button"
          onClick={cyclePhoto}
          disabled={!hasMultiple}
          aria-label={
            hasMultiple
              ? `Memory ${activeIndex + 1} of ${photoUrls.length}. Tap to view next snapshot.`
              : `Memory attached to ${recipientName}'s letter`
          }
          className={`relative block w-full text-left focus-visible:outline-offset-4 ${
            hasMultiple ? "cursor-pointer" : "cursor-default"
          }`}
        >
          <div className="relative aspect-[4/4.65] w-full">
            {photoUrls.map((url, index) => {
              const offset = (index - activeIndex + photoUrls.length) % photoUrls.length;
              const isFront = offset === 0;
              const tilt = TILT_ANGLES[offset % TILT_ANGLES.length];
              const translateY = offset * 5;
              const scale = isFront ? 1 : Math.max(0.92, 1 - offset * 0.04);
              const caption = captions[index]?.trim();

              return (
                <figure
                  key={`${url}-${index}`}
                  className="absolute inset-0 flex flex-col rounded-[5px] border border-[#e5dfd4] bg-[#fffdf9] p-3 pb-3.5 transition-all duration-500 ease-out"
                  style={{
                    zIndex: photoUrls.length - offset,
                    transform: `translateY(${translateY}px) scale(${scale}) rotate(${isFront ? tilt * 0.45 : tilt}deg)`,
                    boxShadow: isFront ? "0 14px 30px rgba(44, 44, 44, 0.16)" : "none",
                    opacity: offset > 2 ? 0 : 1,
                  }}
                >
                  <div className="flex-1 overflow-hidden rounded-[2px] bg-[#f4efe7]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={caption || `Keepsake photo ${index + 1} for ${recipientName}`}
                      className="h-full w-full object-cover"
                      loading={index === 0 ? "eager" : "lazy"}
                    />
                  </div>
                  <figcaption className="mt-2.5 flex min-h-[26px] items-center justify-center px-1 text-center font-[family-name:var(--font-heading)] text-sm italic text-[#3f3830]">
                    {caption || (hasMultiple ? `Memory ${index + 1}` : "")}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </button>
      </div>

      {hasMultiple ? (
        <div
          className="mt-5 flex items-center gap-3 text-xs"
          style={{ color: "var(--card-ink-muted)" }}
        >
          <span>Tap snapshot to turn</span>
          <span aria-hidden="true" style={{ color: "var(--card-line)" }}>
            •
          </span>
          <span className="tabular-nums font-medium" style={{ color: "var(--card-ink)" }}>
            {activeIndex + 1} / {photoUrls.length}
          </span>
        </div>
      ) : null}
    </div>
  );
}
