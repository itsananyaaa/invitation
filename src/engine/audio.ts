"use client";

import { weddingConfig } from "@/config/wedding.config";

const YOUTUBE_TRACK_ID = "CqXjW27NlHs";

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (v: number) => void;
  getPlayerState?: () => number;
  destroy?: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        opts: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayer }) => void;
            onStateChange?: (e: { data: number }) => void;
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
  private ytPlaying = false;
  private ytInitStarted = false;
  private unlocked = false;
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

    const createPlayer = () => {
      if (!window.YT?.Player || this.ytPlayer) return;
      this.ytPlayer = new window.YT.Player(hostEl, {
        width: "240",
        height: "135",
        videoId: YOUTUBE_TRACK_ID,
        playerVars: {
          autoplay: 1,
          loop: 1,
          playlist: YOUTUBE_TRACK_ID,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          enablejsapi: 1,
        },
        events: {
          onReady: (e) => {
            this.ytPlayer = e.target;
            e.target.setVolume(62);
            if (!this.muted) {
              try {
                e.target.unMute();
                e.target.playVideo();
              } catch {
                e.target.mute();
              }
            } else {
              e.target.mute();
            }
          },
          onStateChange: (e) => {
            // 1 === PLAYING, 0 === ENDED
            if (e.data === 1) {
              this.ytPlaying = true;
              if (this.ambience && !this.ambience.paused) {
                this.ambience.pause();
              }
            } else if (e.data === 0) {
              this.ytPlayer?.playVideo();
            } else if (e.data === 2) {
              this.ytPlaying = false;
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

  public unlockAndSync(muted: boolean): void {
    if (!weddingConfig.features.audio || typeof window === "undefined") return;
    this.muted = muted;

    if (!this.unlocked) {
      this.unlocked = true;
      this.ambience = new Audio("/audio/dawn-ambience.wav");
      this.ambience.loop = true;
      this.ambience.volume = 0.24;

      this.bell = new Audio("/audio/bell-chime.wav");
      this.bell.volume = 0.72;
    }

    this.ensureWebAudio();
    this.syncPlayback();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.unlocked && !muted) {
      this.unlockAndSync(false);
      return;
    }
    this.syncPlayback();
  }

  private syncPlayback(): void {
    if (this.muted) {
      this.ambience?.pause();
      if (this.ytPlayer) {
        try {
          this.ytPlayer.mute();
          this.ytPlayer.pauseVideo();
        } catch {
          // Ignore YT iframe state timing errors
        }
      }
      return;
    }

    if (this.ytPlayer) {
      try {
        this.ytPlayer.unMute();
        this.ytPlayer.setVolume(62);
        this.ytPlayer.playVideo();
      } catch {
        // Fallback bed handles initial gesture if player is still buffering
      }
    }

    // Play soft acoustic bed until YouTube track starts streaming cleanly
    if (this.ambience && !this.ytPlaying) {
      void this.ambience.play().catch(() => {});
    }
  }

  /**
   * Plays an instant, resonant bronze Kerala temple bell chime via Web Audio API
   * plus the bundled WAV buffer so every tap produces an unmistakable bell ring.
   */
  public playBellChime(): void {
    if (!weddingConfig.features.audio || typeof window === "undefined") {
      return;
    }

    // Direct user gesture on the bell should always unlock & sound audible immediately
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

        // Authentic South Indian bronze bell partials (inharmonic overtones + warm hum)
        const partials: Array<[number, number, number]> = [
          [261.63, 0.35, 2.8], // Warm fundamental hum
          [523.25, 0.52, 2.4], // Primary strike tone
          [1046.5, 0.28, 1.8], // Bright bronze octave
          [1396.9, 0.16, 1.3], // Metallic bell crown ring
          [1975.5, 0.09, 0.75], // Initial clapper transient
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
