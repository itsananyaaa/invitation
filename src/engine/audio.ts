"use client";

import { weddingConfig } from "@/config/wedding.config";

const YOUTUBE_TRACK_ID = "CqXjW27NlHs";

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted?: () => boolean;
  getPlayerState?: () => number;
  setVolume: (v: number) => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        opts: {
          height?: string | number;
          width?: string | number;
          videoId?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayer }) => void;
            onStateChange?: (e: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayer;
      PlayerState?: { PLAYING: number; ENDED: number; PAUSED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

class InvitationAudioManager {
  private ambience: HTMLAudioElement | null = null;
  private bell: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private ytPlayer: YTPlayer | null = null;
  private ytReady = false;
  private ytPlaying = false;
  private ytErrored = false;
  private ytInitStarted = false;
  private unlocked = false;
  private hasTrustedGesture = false;
  private muted = false;

  public mountYouTubePlayer(hostEl: HTMLElement | null): void {
    if (
      !weddingConfig.features.audio ||
      typeof window === "undefined" ||
      !hostEl ||
      this.ytInitStarted
    ) {
      return;
    }
    this.ytInitStarted = true;

    // Pre-create iframe with explicit autoplay + compute-pressure permission before YT embed boots
    let iframeEl = hostEl.querySelector("iframe");
    if (!iframeEl) {
      const origin = encodeURIComponent(window.location.origin);
      iframeEl = document.createElement("iframe");
      iframeEl.id = "sv-yt-player";
      iframeEl.width = "200";
      iframeEl.height = "113";
      iframeEl.title = "Background Classical Instrumental — Sitar & Flute";
      iframeEl.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; compute-pressure";
      iframeEl.src =
        `https://www.youtube.com/embed/${YOUTUBE_TRACK_ID}` +
        `?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_TRACK_ID}` +
        `&controls=0&disablekb=1&fs=0&modestbranding=1&rel=0&playsinline=1&enablejsapi=1&origin=${origin}`;
      hostEl.appendChild(iframeEl);
    }

    const createPlayer = () => {
      if (!window.YT?.Player || this.ytPlayer) return;
      this.ytPlayer = new window.YT.Player(iframeEl, {
        events: {
          onReady: (e) => {
            this.ytReady = true;
            this.ytPlayer = e.target;
            e.target.setVolume(72);

            const browserActivated =
              typeof navigator !== "undefined" &&
              !!(navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } })
                .userActivation?.hasBeenActive;

            if (this.muted) {
              e.target.mute();
              return;
            }

            // Always start muted first so Chrome lets YouTube stream & buffer without halting at t=0
            try {
              e.target.mute();
              e.target.playVideo();
            } catch {
              // Ignore
            }

            if (this.hasTrustedGesture || browserActivated) {
              try {
                e.target.unMute();
                e.target.setVolume(72);
                e.target.playVideo();
              } catch {
                // Will retry cleanly on gesture
              }
            }
          },
          onStateChange: (e) => {
            if (e.data === 1) {
              const isStillMuted = this.ytPlayer?.isMuted?.() ?? true;
              this.ytPlaying = !isStillMuted;
              if (this.ytPlaying && this.ambience && !this.ambience.paused) {
                this.ambience.pause();
              }
            } else if (e.data === 0) {
              this.ytPlayer?.playVideo();
            } else if (e.data === 2) {
              this.ytPlaying = false;
            }
          },
          onError: () => {
            this.ytErrored = true;
            this.ytPlaying = false;
            if (!this.muted && this.ambience) {
              void this.ambience.play().catch(() => {});
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      createPlayer();
      return;
    }

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      createPlayer();
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  }

  private ensureWebAudio(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      void this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public isActivelyPlayingUnmuted(): boolean {
    if (this.muted) return true; // Nothing expected when muted
    if (this.ytErrored) {
      return !!this.ambience && !this.ambience.paused;
    }
    if (this.ytPlayer && this.ytReady) {
      const st = this.ytPlayer.getPlayerState?.();
      const stillMuted = this.ytPlayer.isMuted?.() ?? true;
      if (st === 1 && !stillMuted) {
        this.ytPlaying = true;
        return true;
      }
    }
    return this.ytPlaying;
  }

  /**
   * Probes browser autoplay permission silently on load without breaking pre-buffered YT playback.
   */
  public tryAutoStartOnLoad(): void {
    if (!weddingConfig.features.audio || typeof window === "undefined" || this.muted) return;

    this.ensureAudioElements();
    const browserActivated = !!(
      navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }
    ).userActivation?.hasBeenActive;

    if (browserActivated) {
      this.hasTrustedGesture = true;
      this.ensureWebAudio();
      this.syncPlayback();
      return;
    }

    if (this.ambience) {
      void this.ambience
        .play()
        .then(() => {
          // Browser allowed unmuted autoplay on cold load/refresh!
          this.hasTrustedGesture = true;
          this.ensureWebAudio();
          this.syncPlayback();
        })
        .catch(() => {
          // Autoplay gated by browser until first interaction; YT continues buffering muted
        });
    }
  }

  private ensureAudioElements(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      this.ambience = new Audio("/audio/dawn-ambience.wav");
      this.ambience.loop = true;
      this.ambience.volume = 0.24;

      this.bell = new Audio("/audio/bell-chime.wav");
      this.bell.volume = 0.72;
    }
  }

  public unlockAndSync(muted: boolean): void {
    if (!weddingConfig.features.audio || typeof window === "undefined") return;
    this.muted = muted;
    this.hasTrustedGesture = true;
    this.ensureAudioElements();
    this.ensureWebAudio();
    this.syncPlayback();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.unlocked && !muted) {
      this.tryAutoStartOnLoad();
      return;
    }
    this.syncPlayback();
  }

  private syncPlayback(): void {
    if (this.muted) {
      this.ambience?.pause();
      if (this.ytPlayer && this.ytReady) {
        try {
          this.ytPlayer.mute();
          this.ytPlayer.pauseVideo();
        } catch {
          // Ignore YT iframe timing
        }
      }
      this.ytPlaying = false;
      return;
    }

    if (this.ytPlayer && this.ytReady && !this.ytErrored && this.hasTrustedGesture) {
      try {
        this.ytPlayer.unMute();
        this.ytPlayer.setVolume(72);
        this.ytPlayer.playVideo();
        window.setTimeout(() => {
          if (this.muted || !this.ytPlayer) return;
          const st = this.ytPlayer.getPlayerState?.();
          const stillMuted = this.ytPlayer.isMuted?.() ?? true;
          this.ytPlaying = st === 1 && !stillMuted;
          if (this.ytPlaying && this.ambience && !this.ambience.paused) {
            this.ambience.pause();
          }
        }, 250);
      } catch {
        // Fallback bed handles initial gesture if player is still buffering
      }
    }

    if (this.ambience && !this.ytPlaying && this.hasTrustedGesture) {
      void this.ambience.play().catch(() => {});
    }
  }

  /**
   * Plays a resonant multi-partial bronze temple bell chime immediately on user click.
   */
  public playBellChime(): void {
    if (!weddingConfig.features.audio || typeof window === "undefined") {
      return;
    }
    if (!this.unlocked) {
      this.unlockAndSync(this.muted);
    }

    const ctx = this.ensureWebAudio();
    if (ctx) {
      try {
        const now = ctx.currentTime;
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.001, now);
        master.gain.exponentialRampToValueAtTime(0.55, now + 0.014);
        master.gain.exponentialRampToValueAtTime(0.0008, now + 2.9);
        master.connect(ctx.destination);

        const partials: Array<[number, number, number]> = [
          [261.63, 0.35, 2.8],
          [523.25, 0.52, 2.4],
          [1046.5, 0.28, 1.8],
          [1396.9, 0.16, 1.3],
          [1975.5, 0.09, 0.75],
        ];

        for (const [freq, amp, decay] of partials) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = freq < 600 ? "sine" : "triangle";
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(amp, now);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + decay);
          osc.connect(gain);
          gain.connect(master);
          osc.start(now);
          osc.stop(now + decay + 0.05);
        }
      } catch {
        // Ignore WebAudio restriction edge cases
      }
    }

    if (this.bell) {
      try {
        this.bell.currentTime = 0;
        void this.bell.play().catch(() => {});
      } catch {
        // Ignore WAV playback fallback error
      }
    }
  }
}

export const audioManager = new InvitationAudioManager();
