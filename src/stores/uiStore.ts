"use client";

import { create } from "zustand";
import type { QualityTier } from "@/config/quality";

export interface DebugMetrics {
  rail: number;
  timeOfDay: number;
  fps: number;
  dpr: number;
  drawCalls: number;
  triangles: number;
  textures: number;
  geometries: number;
}

export interface UIState {
  activeChapterIndex: number;
  railProgress: number;
  timeOfDay: number;
  introPhase: "loading" | "revealing" | "exploring";
  templeReady: boolean;

  audioUnlocked: boolean;
  muted: boolean;
  reducedMotion: boolean;
  manualReducedMotion: boolean | null;

  posterMode: boolean;
  webglContextLost: boolean;
  modalOpenCount: number;

  qualityTier: QualityTier;
  activeEventTint: string;
  liveAnnouncement: string;

  // Interactive chapter states (reset cleanly on Return to Beginning)
  thresholdLampLit: boolean;
  thresholdBellPulse: number;
  hallScrollProgress: number;
  muhurthamLitWicks: number[];
  venueRotationRad: number;
  sadyaServedCount: number;
  blessingsCount: number;
  petalBurstSeq: number;
  finaleWaveStarted: boolean;
  finaleAllLit: boolean;

  debugMetrics: DebugMetrics;

  setActiveChapterIndex: (index: number) => void;
  setRailProgress: (rail: number, timeOfDay: number) => void;
  setIntroPhase: (phase: "loading" | "revealing" | "exploring") => void;
  setTempleReady: (ready: boolean) => void;
  unlockAudio: () => void;
  setMuted: (muted: boolean) => void;
  toggleMute: () => void;
  setReducedMotion: (val: boolean, isManual?: boolean) => void;
  setPosterMode: (val: boolean) => void;
  setWebglContextLost: (val: boolean) => void;
  pushModal: () => void;
  popModal: () => void;
  setQualityTier: (tier: QualityTier) => void;
  setActiveEventTint: (hex: string) => void;
  announce: (msg: string) => void;
  setDebugMetrics: (metrics: Partial<DebugMetrics>) => void;

  lightThresholdLamp: () => void;
  ringThresholdBell: () => void;
  advanceHallScroll: (delta: number) => void;
  lightMuhurthamWick: (wickIndex: number) => void;
  toggleMuhurthamWick: (wickIndex: number) => void;
  resetMuhurthamWicks: () => void;
  rotateVenue: (deltaRad: number) => void;
  serveNextSadyaDish: (maxDishes: number) => void;
  resetSadya: () => void;
  setBlessingsCount: (count: number) => void;
  triggerPetalShower: () => void;
  triggerFinaleWave: () => void;
  setFinaleAllLit: (lit: boolean) => void;
  resetAllInteractions: () => void;
}

const MUTE_STORAGE_KEY = "smrithi-ved-muted";
const REDUCED_STORAGE_KEY = "smrithi-ved-reduced-motion";

export function readStoredBool(key: string): boolean | null {
  try {
    const val = window.localStorage.getItem(key);
    if (val === "true") return true;
    if (val === "false") return false;
    return null;
  } catch {
    return null;
  }
}

export function writeStoredBool(key: string, val: boolean): void {
  try {
    window.localStorage.setItem(key, String(val));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export const useUIStore = create<UIState>((set, get) => ({
  activeChapterIndex: 0,
  railProgress: 0,
  timeOfDay: 0,
  introPhase: "loading",
  templeReady: false,

  audioUnlocked: false,
  muted: false,
  reducedMotion: false,
  manualReducedMotion: null,

  posterMode: false,
  webglContextLost: false,
  modalOpenCount: 0,

  qualityTier: "mid",
  activeEventTint: "#C49A45",
  liveAnnouncement: "",

  thresholdLampLit: false,
  thresholdBellPulse: 0,
  hallScrollProgress: 0,
  muhurthamLitWicks: [],
  venueRotationRad: 0,
  sadyaServedCount: 0,
  blessingsCount: 0,
  petalBurstSeq: 0,
  finaleWaveStarted: false,
  finaleAllLit: false,

  debugMetrics: {
    rail: 0,
    timeOfDay: 0,
    fps: 60,
    dpr: 1,
    drawCalls: 0,
    triangles: 0,
    textures: 0,
    geometries: 0,
  },

  setActiveChapterIndex: (index) => set({ activeChapterIndex: index }),
  setRailProgress: (railProgress, timeOfDay) => set({ railProgress, timeOfDay }),
  setIntroPhase: (introPhase) => set({ introPhase }),
  setTempleReady: (templeReady) => set({ templeReady }),

  unlockAudio: () => {
    const storedMute = readStoredBool(MUTE_STORAGE_KEY);
    const shouldMute = storedMute !== null ? storedMute : false;
    set({ audioUnlocked: true, muted: shouldMute });
  },

  setMuted: (muted) => {
    writeStoredBool(MUTE_STORAGE_KEY, muted);
    set({ muted });
  },

  toggleMute: () => {
    const next = !get().muted;
    writeStoredBool(MUTE_STORAGE_KEY, next);
    set({ muted: next, audioUnlocked: true });
  },

  setReducedMotion: (val, isManual = false) => {
    if (isManual) {
      writeStoredBool(REDUCED_STORAGE_KEY, val);
      set({ reducedMotion: val, manualReducedMotion: val });
    } else {
      const manual = get().manualReducedMotion ?? readStoredBool(REDUCED_STORAGE_KEY);
      if (manual !== null) {
        set({ reducedMotion: manual, manualReducedMotion: manual });
      } else {
        set({ reducedMotion: val });
      }
    }
  },

  setPosterMode: (posterMode) => set({ posterMode }),
  setWebglContextLost: (webglContextLost) => set({ webglContextLost }),
  pushModal: () => set((s) => ({ modalOpenCount: s.modalOpenCount + 1 })),
  popModal: () => set((s) => ({ modalOpenCount: Math.max(0, s.modalOpenCount - 1) })),
  setQualityTier: (qualityTier) => set({ qualityTier }),
  setActiveEventTint: (activeEventTint) => set({ activeEventTint }),
  announce: (liveAnnouncement) => set({ liveAnnouncement }),
  setDebugMetrics: (metrics) =>
    set((s) => ({ debugMetrics: { ...s.debugMetrics, ...metrics } })),

  lightThresholdLamp: () =>
    set((s) => {
      const next = !s.thresholdLampLit;
      return {
        thresholdLampLit: next,
        liveAnnouncement: next
          ? "Lamp lit at the sacred threshold."
          : "Lamp extinguished at the sacred threshold.",
      };
    }),
  ringThresholdBell: () =>
    set((s) => ({
      thresholdBellPulse: s.thresholdBellPulse + 1,
      liveAnnouncement: "Temple bell chimed.",
    })),
  advanceHallScroll: (delta) =>
    set((s) => ({
      hallScrollProgress: Math.min(1, Math.max(0, s.hallScrollProgress + delta)),
    })),
  lightMuhurthamWick: (wickIndex) =>
    set((s) => {
      if (s.muhurthamLitWicks.includes(wickIndex) || s.muhurthamLitWicks.length >= 5) {
        return s;
      }
      return { muhurthamLitWicks: [...s.muhurthamLitWicks, wickIndex] };
    }),
  toggleMuhurthamWick: (wickIndex) =>
    set((s) => {
      if (s.muhurthamLitWicks.includes(wickIndex)) {
        return {
          muhurthamLitWicks: s.muhurthamLitWicks.filter((w) => w !== wickIndex),
        };
      }
      if (s.muhurthamLitWicks.length >= 5) return s;
      return { muhurthamLitWicks: [...s.muhurthamLitWicks, wickIndex] };
    }),
  resetMuhurthamWicks: () =>
    set({
      muhurthamLitWicks: [],
      liveAnnouncement: "Muhurtham lamp wicks extinguished. Tap to light again.",
    }),
  rotateVenue: (deltaRad) =>
    set((s) => ({ venueRotationRad: s.venueRotationRad + deltaRad })),
  serveNextSadyaDish: (maxDishes) =>
    set((s) => ({
      sadyaServedCount: Math.min(maxDishes, s.sadyaServedCount + 1),
    })),
  resetSadya: () => set({ sadyaServedCount: 0, liveAnnouncement: "Banana leaf cleared." }),
  setBlessingsCount: (blessingsCount) => set({ blessingsCount }),
  triggerPetalShower: () =>
    set((s) => ({ petalBurstSeq: s.petalBurstSeq + 1 })),
  triggerFinaleWave: () => set({ finaleWaveStarted: true }),
  setFinaleAllLit: (finaleAllLit) =>
    set({
      finaleAllLit,
      liveAnnouncement: finaleAllLit ? "All lamps lit across the courtyard." : "",
    }),
  resetAllInteractions: () =>
    set({
      thresholdLampLit: false,
      thresholdBellPulse: 0,
      hallScrollProgress: 0,
      muhurthamLitWicks: [],
      venueRotationRad: 0,
      sadyaServedCount: 0,
      finaleWaveStarted: false,
      finaleAllLit: false,
      liveAnnouncement: "Returned to the beginning.",
    }),
}));
