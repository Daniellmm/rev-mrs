/**
 * The YouTube IFrame Player API, loaded once on first use, with players in privacy-enhanced
 * mode (youtube-nocookie.com). Only the parts this site uses are typed here.
 */

type YTPlayerVars = {
  autoplay: 0 | 1;
  mute: 0 | 1;
  controls: 0 | 1;
  start?: number;
  playsinline: 1;
  rel: 0;
  iv_load_policy: 3;
  disablekb: 0 | 1;
  origin?: string;
};

type YTPlayer = {
  playVideo(): void;
  pauseVideo(): void;
  mute(): void;
  unMute(): void;
  destroy(): void;
};

type YTPlayerOptions = {
  host: string;
  videoId: string;
  width: string;
  height: string;
  playerVars: YTPlayerVars;
  events: {
    onReady?(event: { target: YTPlayer }): void;
    onStateChange?(event: { data: number }): void;
    onError?(event: { data: number }): void;
  };
};

type YTNamespace = { Player: new (element: HTMLElement, options: YTPlayerOptions) => YTPlayer };

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** YT.PlayerState values. */
const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;

export type PlayerHandle = { play(): void; pause(): void; mute(): void; unMute(): void; destroy(): void };

let api: Promise<void> | null = null;

/** Injects the API script the first time it is needed; later calls share the same promise. */
export function loadYouTubeApi(): Promise<void> {
  if (api) return api;
  api = new Promise<void>((resolve, reject) => {
    if (window.YT?.Player) {
      resolve();
      return;
    }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      api = null;
      script.remove();
      reject(new Error("The YouTube player API could not be loaded"));
    };
    document.head.appendChild(script);
  });
  return api;
}

/**
 * Puts a player inside `host` (which must be positioned; the player fills it) and resolves once
 * the player is ready. The caller destroys it, or aborts `signal`; either removes the iframe.
 */
export async function createPlayer(
  host: HTMLElement,
  opts: {
    videoId: string;
    muted: boolean;
    controls: boolean;
    start?: number;
    onPlaying?(): void;
    onPaused?(): void;
    onEnded?(): void;
    onError?(code: number): void;
    /** Aborting before the player is ready stops it being created, or destroys it. */
    signal?: AbortSignal;
  },
): Promise<PlayerHandle> {
  await loadYouTubeApi();
  const YT = window.YT;
  if (!YT) throw new Error("The YouTube player API is missing");
  if (opts.signal?.aborted) throw new DOMException("The player was cancelled", "AbortError");

  // Each player gets its own slot filling `host`, so destroying one never touches another.
  // The API replaces the element it is given with the iframe, so that is a child of the slot,
  // never an element React renders.
  const slot = document.createElement("div");
  slot.style.cssText = "position:absolute;inset:0";
  const mount = document.createElement("div");
  slot.appendChild(mount);
  host.appendChild(slot);

  return new Promise<PlayerHandle>((resolve) => {
    let destroyed = false;
    const player = new YT.Player(mount, {
      host: "https://www.youtube-nocookie.com",
      videoId: opts.videoId,
      width: "100%",
      height: "100%",
      playerVars: {
        autoplay: 1,
        mute: opts.muted ? 1 : 0,
        controls: opts.controls ? 1 : 0,
        ...(opts.start ? { start: Math.floor(opts.start) } : {}),
        playsinline: 1,
        rel: 0,
        iv_load_policy: 3,
        disablekb: opts.controls ? 0 : 1,
        origin: window.location.origin,
      },
      events: {
        onReady: () => resolve(handle),
        onStateChange: (event) => {
          if (event.data === PLAYING) opts.onPlaying?.();
          else if (event.data === PAUSED) opts.onPaused?.();
          else if (event.data === ENDED) opts.onEnded?.();
        },
        onError: (event) => opts.onError?.(event.data),
      },
    });

    const handle: PlayerHandle = {
      play: () => !destroyed && player.playVideo(),
      pause: () => !destroyed && player.pauseVideo(),
      mute: () => !destroyed && player.mute(),
      unMute: () => !destroyed && player.unMute(),
      destroy: () => {
        if (destroyed) return;
        destroyed = true;
        try {
          player.destroy();
        } catch {
          // Already gone with its host.
        }
        slot.remove();
      },
    };
    opts.signal?.addEventListener("abort", handle.destroy, { once: true });
  });
}
