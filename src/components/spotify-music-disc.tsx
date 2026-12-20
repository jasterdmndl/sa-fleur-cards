"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ChevronDown,
  ChevronUp,
  Disc3,
  ExternalLink,
  Music,
  Pause,
  Play,
} from "lucide-react";
import type { SpotifyTrackMeta } from "@/modules/cards/domain/types";
import { parseSpotifyUrl } from "@/modules/cards/domain/media-url";

interface SpotifyEmbedController {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  destroy?: () => void;
  addListener?: (
    event: string,
    cb: (data?: { data?: { isPaused?: boolean } }) => void
  ) => void;
}

interface SpotifyIFrameAPI {
  createController: (
    element: HTMLElement,
    options: { uri: string; width: string | number; height: number; theme?: number },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIFrameAPI) => void;
    __saFleurSpotifyApi?: SpotifyIFrameAPI;
  }
}

export interface SpotifyMusicDiscHandle {
  playFromUserGesture: (options?: { expandIfBlocked?: boolean }) => void;
}

interface SpotifyMusicDiscProps {
  spotifyUrl: string;
  trackMeta: SpotifyTrackMeta | null;
  visible: boolean;
  autoPlayOnLoad?: boolean;
}

const SPOTIFY_API_SRC = "https://open.spotify.com/embed/iframe-api/v1";

// Module-level singleton loader so React 19 StrictMode double-mounts never lose the callback.
let spotifyApiPromise: Promise<SpotifyIFrameAPI> | null = null;

function loadSpotifyIframeApi(): Promise<SpotifyIFrameAPI> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser only"));
  }
  if (window.__saFleurSpotifyApi) {
    return Promise.resolve(window.__saFleurSpotifyApi);
  }
  if (spotifyApiPromise) {
    return spotifyApiPromise;
  }

  spotifyApiPromise = new Promise<SpotifyIFrameAPI>((resolve, reject) => {
    const prev = window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady = (api) => {
      window.__saFleurSpotifyApi = api;
      prev?.(api);
      resolve(api);
    };

    if (!document.querySelector(`script[src="${SPOTIFY_API_SRC}"]`)) {
      const script = document.createElement("script");
      script.src = SPOTIFY_API_SRC;
      script.async = true;
      script.onerror = () => {
        spotifyApiPromise = null;
        reject(new Error("Failed to load Spotify IFrame API"));
      };
      document.head.appendChild(script);
    }
  });

  return spotifyApiPromise;
}

export const SpotifyMusicDisc = forwardRef<SpotifyMusicDiscHandle, SpotifyMusicDiscProps>(
  function SpotifyMusicDisc({ spotifyUrl, trackMeta, visible, autoPlayOnLoad = true }, ref) {
    const parsed = parseSpotifyUrl(spotifyUrl);
    const embedHostRef = useRef<HTMLDivElement | null>(null);
    const controllerRef = useRef<SpotifyEmbedController | null>(null);
    const isReadyRef = useRef(false);
    const pendingPlayRef = useRef(false);
    const isPlayingRef = useRef(false);
    const verifyTimerRef = useRef<number | null>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [playerReady, setPlayerReady] = useState(false);
    const [useDirectFallback, setUseDirectFallback] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);

    function setPlayingState(next: boolean) {
      isPlayingRef.current = next;
      setIsPlaying(next);
    }

    function scheduleAutoExpandIfBlocked() {
      if (verifyTimerRef.current) {
        window.clearTimeout(verifyTimerRef.current);
      }
      verifyTimerRef.current = window.setTimeout(() => {
        if (!isPlayingRef.current) {
          setExpanded(true);
          setDrawerOpen(true);
        }
      }, 900);
    }

    useImperativeHandle(ref, () => ({
      playFromUserGesture(options) {
        if (isPlayingRef.current) return;
        if (useDirectFallback) {
        setExpanded(true);
        setDrawerOpen(true);
        return;
      }

      if (controllerRef.current && isReadyRef.current) {
          try {
            controllerRef.current.play();
            if (options?.expandIfBlocked) {
              scheduleAutoExpandIfBlocked();
            }
          } catch {
            if (options?.expandIfBlocked) {
              setExpanded(true);
              setDrawerOpen(true);
            }
          }
        } else {
          pendingPlayRef.current = true;
        }
      },
    }));

    useEffect(() => {
      if (!parsed || !embedHostRef.current) return;
      const uri = parsed.uri;
      let cancelled = false;
      isReadyRef.current = false;
      setUseDirectFallback(false);
      setPlayerReady(false);

      // Never leave the player blank forever if Spotify's IFrame API loader stalls.
      const fallbackTimer = window.setTimeout(() => {
        if (!cancelled && !isReadyRef.current) {
          setUseDirectFallback(true);
        }
      }, 8000);

      // Keep the vinyl disc spinning even when using the direct Spotify iframe fallback.
      function handleSpotifyMessage(event: MessageEvent) {
        if (event.origin !== "https://open.spotify.com") return;
        const msg = event.data as
          | {
              type?: string;
              payload?: { isPaused?: boolean };
              data?: { isPaused?: boolean };
            }
          | null
          | undefined;
        if (msg?.type === "playback_update") {
          const paused = msg.payload?.isPaused ?? msg.data?.isPaused;
          if (typeof paused === "boolean") {
            setPlayingState(!paused);
          }
        }
      }
      window.addEventListener("message", handleSpotifyMessage);

      loadSpotifyIframeApi()
        .then((api) => {
          if (cancelled || !embedHostRef.current) return;

          // Spotify replaces the passed DOM node with an <iframe>; pass a fresh child
          // so React's embedHostRef stays attached across StrictMode double-mounts.
          const mountNode = document.createElement("div");
          embedHostRef.current.replaceChildren(mountNode);

          api.createController(
            mountNode,
            { uri, width: "100%", height: 80, theme: 0 },
            (controller) => {
              if (cancelled) {
                controller.destroy?.();
                return;
              }
              controllerRef.current = controller;

              controller.addListener?.("ready", () => {
                if (cancelled) return;
                window.clearTimeout(fallbackTimer);
                isReadyRef.current = true;
                setUseDirectFallback(false);
                setPlayerReady(true);

                if ((autoPlayOnLoad || pendingPlayRef.current) && !isPlayingRef.current) {
                  pendingPlayRef.current = false;
                  try {
                    controller.play();
                  } catch {
                    // Mobile browsers may require the first tap; handled silently on user gesture.
                  }
                }
              });

              controller.addListener?.("playback_update", (event) => {
                if (cancelled) return;
                const paused = event?.data?.isPaused;
                if (typeof paused === "boolean") {
                  setPlayingState(!paused);
                }
              });
            }
          );
        })
        .catch(() => {
          if (!cancelled) {
            window.clearTimeout(fallbackTimer);
            setUseDirectFallback(true);
          }
        });

      return () => {
        cancelled = true;
        window.clearTimeout(fallbackTimer);
        window.removeEventListener("message", handleSpotifyMessage);
        isReadyRef.current = false;
        if (verifyTimerRef.current) {
          window.clearTimeout(verifyTimerRef.current);
          verifyTimerRef.current = null;
        }
        controllerRef.current?.destroy?.();
        controllerRef.current = null;
      };
      // Mount once per Spotify URI.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [parsed?.uri]);

    if (!parsed) return null;

    function handleDiscClick() {
      if (!expanded) {
        setExpanded(true);
        setDrawerOpen(true);
        if (useDirectFallback) {
        setExpanded(true);
        setDrawerOpen(true);
        return;
      }

      if (controllerRef.current && isReadyRef.current) {
          try {
            if (isPlayingRef.current) {
              controllerRef.current.togglePlay();
            } else {
              controllerRef.current.play();
              scheduleAutoExpandIfBlocked();
            }
          } catch {
            // Drawer is open for direct one-tap play inside Spotify.
          }
        } else {
          pendingPlayRef.current = true;
        }
        return;
      }

      if (useDirectFallback) {
        setExpanded(true);
        setDrawerOpen(true);
        return;
      }

      if (controllerRef.current && isReadyRef.current) {
        try {
          controllerRef.current.togglePlay();
          if (!isPlayingRef.current) {
            scheduleAutoExpandIfBlocked();
          }
        } catch {
          setDrawerOpen(true);
        }
      } else {
        pendingPlayRef.current = true;
        setDrawerOpen(true);
      }
    }

    function handleCollapse() {
      setDrawerOpen(false);
      setExpanded(false);
    }

    const title = trackMeta?.title ?? "Our song";
    const showEmbedTray = expanded && drawerOpen;

    return (
      <div
        aria-hidden={!visible}
        className={`safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pt-2 transition-all duration-500 ease-out sm:px-5 ${
          visible
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0"
        }`}
      >
        <section
          aria-label="Spotify music disc"
          className={`pointer-events-auto relative transition-all duration-300 ease-out ${
            expanded
              ? "w-full max-w-[460px] rounded-2xl border md:max-w-[540px]"
              : "w-auto rounded-full border-0 bg-transparent"
          }`}
          style={
            expanded
              ? {
                  backgroundColor: "var(--card-paper)",
                  borderColor: "var(--card-line)",
                  boxShadow: "0 -6px 32px rgba(44, 44, 44, 0.14)",
                }
              : undefined
          }
        >
          {/* Keep iframe at real dimensions with opacity-[0.01] when collapsed so browsers don't throttle loading or kill playback. */}
          <div
            className={
              showEmbedTray
                ? "border-b px-3 pb-2.5 pt-3 transition-opacity duration-200"
                : "pointer-events-none fixed bottom-0 left-1/2 -z-10 h-[80px] w-[320px] -translate-x-1/2 opacity-[0.01]"
            }
            style={{ borderColor: "var(--card-line)" }}
          >
            <div className="overflow-hidden rounded-xl">
              {useDirectFallback ? (
                <iframe
                  src={parsed.embedUrl}
                  title={`Spotify player for ${title}`}
                  width="100%"
                  height="80"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="eager"
                  className="block h-[80px] w-full border-0"
                />
              ) : null}
              <div
                ref={embedHostRef}
                className={useDirectFallback ? "hidden" : "h-[80px] w-full"}
              />
            </div>
            {showEmbedTray ? (
              <p
                className="mt-1.5 text-center text-[11px]"
                style={{ color: "var(--card-ink-muted)" }}
              >
                Previews play 30s when signed out · Open in Spotify for the full track
              </p>
            ) : null}
          </div>

          {/* Centered disc-only toggle when collapsed; full vinyl dock when expanded */}
          <div
            className={`relative flex ${
              expanded
                ? "items-center gap-3 px-3.5 py-2.5 sm:px-4"
                : "flex-col items-center justify-center gap-1.5 pb-1"
            }`}
          >
            {!expanded && !isPlaying ? (
              <button
                type="button"
                onClick={handleDiscClick}
                className="rounded-full border px-3 py-1 text-[11px] font-medium shadow-sm transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: "var(--card-paper)",
                  borderColor: "var(--card-line)",
                  color: "var(--card-ink)",
                }}
              >
                Tap the disc for our song
              </button>
            ) : null}

            <div className="relative">
              {isPlaying ? (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
                  <Music
                    className="note-float absolute -top-1 left-2 h-3.5 w-3.5"
                    style={
                      {
                        color: "var(--card-accent)",
                        "--nx": "-12px",
                        animationDelay: "0ms",
                      } as CSSProperties
                    }
                    strokeWidth={2}
                  />
                  <Music
                    className="note-float absolute right-2 top-0 h-3 w-3"
                    style={
                      {
                        color: "var(--card-accent)",
                        "--nx": "14px",
                        animationDelay: "750ms",
                      } as CSSProperties
                    }
                    strokeWidth={2}
                  />
                </div>
              ) : null}

              <button
                type="button"
                onClick={handleDiscClick}
                aria-label={
                  expanded
                    ? isPlaying
                      ? "Pause Spotify song"
                      : "Play Spotify song"
                    : `Open music player for ${title}`
                }
                title={expanded ? title : `${title} — tap to open player`}
                className={`group relative shrink-0 rounded-full transition-transform duration-300 focus-visible:outline-offset-2 ${
                  expanded
                    ? "-mt-6 h-[72px] w-[72px] sm:h-[76px] sm:w-[76px]"
                    : "h-[68px] w-[68px] hover:scale-105 active:scale-95"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-1.5 rounded-full border-2 transition-opacity duration-500 ${
                    isPlaying ? "disc-glow opacity-80" : "opacity-0"
                  }`}
                  style={{ borderColor: "var(--card-accent)" }}
                />

                <span
                  className={`relative flex h-full w-full items-center justify-center rounded-full border-2 border-[#3b332c] bg-[radial-gradient(circle_at_center,#1b1715_0%,#1b1715_34%,#2f2a24_36%,#171412_44%,#2e2822_50%,#151210_60%,#28231d_68%,#141210_78%,#241f1a_86%,#141210_100%)] shadow-[0_10px_24px_rgba(0,0,0,0.3)] vinyl-spin ${
                    isPlaying ? "" : "vinyl-paused"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1 rounded-full bg-[conic-gradient(from_40deg,transparent_0deg,rgba(255,255,255,0.2)_35deg,transparent_75deg,transparent_190deg,rgba(255,255,255,0.1)_225deg,transparent_265deg)]"
                  />

                  {trackMeta?.thumbnailUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={trackMeta.thumbnailUrl}
                      alt={`Album cover for ${title}`}
                      className={`relative z-10 rounded-full border border-[#d4af37] object-cover ${
                        expanded ? "h-9 w-9" : "h-8 w-8"
                      }`}
                    />
                  ) : (
                    <Disc3
                      className="relative z-10 h-8 w-8 text-[#d4af37]"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  )}

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute z-20 h-2 w-2 rounded-full border border-[#d4af37] bg-[#141210]"
                  />
                </span>

                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border shadow-sm"
                  style={{
                    backgroundColor: "var(--card-button-bg)",
                    borderColor: "var(--card-paper)",
                    color: "var(--card-button-ink)",
                  }}
                >
                  {isPlaying ? (
                    <Pause className="h-2.5 w-2.5" strokeWidth={2.5} />
                  ) : (
                    <Play className="ml-0.5 h-2.5 w-2.5" strokeWidth={2.5} />
                  )}
                </span>
              </button>
            </div>

            {expanded ? (
              <>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p
                      className="truncate font-[family-name:var(--font-heading)] text-[15px] font-semibold leading-tight"
                      style={{ color: "var(--card-ink)" }}
                    >
                      {title}
                    </p>
                    {isPlaying ? (
                      <span aria-hidden="true" className="flex h-3 shrink-0 items-end gap-[2px]">
                        <span
                          className="eq-bar w-[2px] rounded-full"
                          style={{ height: "100%", backgroundColor: "var(--card-accent)" }}
                        />
                        <span
                          className="eq-bar w-[2px] rounded-full"
                          style={{
                            height: "100%",
                            backgroundColor: "var(--card-accent)",
                            animationDelay: "180ms",
                          }}
                        />
                        <span
                          className="eq-bar w-[2px] rounded-full"
                          style={{
                            height: "100%",
                            backgroundColor: "var(--card-accent)",
                            animationDelay: "360ms",
                          }}
                        />
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-0.5 flex items-center gap-2 text-[11.5px]">
                    <span style={{ color: "var(--card-ink-muted)" }}>
                      {isPlaying
                        ? "Now spinning"
                        : playerReady || useDirectFallback
                          ? "Tap disc or play below"
                          : "Loading Spotify..."}
                    </span>
                    <span aria-hidden="true" style={{ color: "var(--card-line)" }}>
                      •
                    </span>
                    <a
                      href={parsed.openUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium underline hover:opacity-80"
                      style={{ color: "var(--card-accent)" }}
                    >
                      Spotify
                      <ExternalLink className="h-2.5 w-2.5" strokeWidth={2} aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen((prev) => !prev)}
                    aria-expanded={drawerOpen}
                    aria-label={drawerOpen ? "Hide Spotify bar" : "Show Spotify bar"}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors"
                    style={{
                      borderColor: "var(--card-line)",
                      color: "var(--card-ink)",
                      backgroundColor: "var(--card-subtle-bg)",
                    }}
                  >
                    {drawerOpen ? (
                      <ChevronDown className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <ChevronUp className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCollapse}
                    aria-label="Minimize to disc only"
                    className="inline-flex h-9 items-center justify-center rounded-full border px-3 text-xs font-medium transition-colors"
                    style={{
                      borderColor: "var(--card-line)",
                      color: "var(--card-ink)",
                      backgroundColor: "var(--card-subtle-bg)",
                    }}
                  >
                    Hide
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </section>
      </div>
    );
  }
);
