export type QualityTier = "low" | "mid" | "high";

export interface QualityPreset {
  tier: QualityTier;
  dprCap: number;
  dprFloor: number;
  particles: number;
  finaleLamps: number;
  shadows: "none" | "static" | "dynamic";
  glow: "none" | "emissive" | "bloom";
  textureMax: 1024 | 2048;
  antialias: boolean;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityPreset> = {
  low: {
    tier: "low",
    dprCap: 1.0,
    dprFloor: 0.75,
    particles: 40,
    finaleLamps: 120,
    shadows: "none",
    glow: "none",
    textureMax: 1024,
    antialias: false,
  },
  mid: {
    tier: "mid",
    dprCap: 1.5,
    dprFloor: 0.9,
    particles: 120,
    finaleLamps: 300,
    shadows: "static",
    glow: "emissive",
    textureMax: 2048,
    antialias: true,
  },
  high: {
    tier: "high",
    dprCap: 2.0,
    dprFloor: 1.0,
    particles: 300,
    finaleLamps: 600,
    shadows: "dynamic",
    glow: "bloom",
    textureMax: 2048,
    antialias: true,
  },
};
