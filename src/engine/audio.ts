"use client";

import { weddingConfig } from "@/config/wedding.config";

class InvitationAudioManager {
  private ambience: HTMLAudioElement | null = null;
  private bell: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = true;

  public unlockAndSync(muted: boolean): void {
    if (!weddingConfig.features.audio || typeof window === "undefined") return;
    this.muted = muted;

    if (!this.unlocked) {
      this.unlocked = true;
      // Only create & load audio elements AFTER explicit user gesture
      this.ambience = new Audio("/audio/dawn-ambience.wav");
      this.ambience.loop = true;
      this.ambience.volume = 0.22;

      this.bell = new Audio("/audio/bell-chime.wav");
      this.bell.volume = 0.35;
    }

    if (this.ambience) {
      if (this.muted) {
        this.ambience.pause();
      } else {
        void this.ambience.play().catch(() => {
          // Autoplay policy blocked; will retry on next gesture
        });
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.unlocked) return;
    if (this.ambience) {
      if (muted) {
        this.ambience.pause();
      } else {
        void this.ambience.play().catch(() => {});
      }
    }
  }

  public playBellChime(): void {
    if (!weddingConfig.features.audio || !this.unlocked || this.muted || !this.bell) {
      return;
    }
    try {
      this.bell.currentTime = 0;
      void this.bell.play().catch(() => {});
    } catch {
      // Ignore audio errors
    }
  }
}

export const audioManager = new InvitationAudioManager();
