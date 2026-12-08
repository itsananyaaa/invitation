import { getGPUTier } from "detect-gpu";
import { QUALITY_PRESETS, type QualityTier } from "@/config/quality";

export async function detectInitialQualityTier(): Promise<QualityTier> {
  if (typeof window === "undefined") return "mid";

  const deviceMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;

  try {
    const gpu = await getGPUTier({
      failIfMajorPerformanceCaveat: false,
    });
    if (gpu.tier <= 1 || deviceMem <= 2 || cores <= 2) {
      return "low";
    }
    if (gpu.tier === 2 || deviceMem <= 4) {
      return "mid";
    }
    return "high";
  } catch {
    // Fallback heuristic if GPU tier detection fails once
    if (deviceMem <= 2 || cores <= 2) return "low";
    if (window.innerWidth < 768) return "mid";
    return "mid";
  }
}

export class SustainedPerfGovernor {
  private slowFrames = 0;
  private fastFrames = 0;
  private currentDpr: number;
  private tier: QualityTier;

  constructor(tier: QualityTier) {
    this.tier = tier;
    this.currentDpr = Math.min(
      typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
      QUALITY_PRESETS[tier].dprCap
    );
  }

  public setTier(tier: QualityTier): void {
    this.tier = tier;
    this.currentDpr = Math.min(this.currentDpr, QUALITY_PRESETS[tier].dprCap);
    this.currentDpr = Math.max(this.currentDpr, QUALITY_PRESETS[tier].dprFloor);
  }

  public getDpr(): number {
    return this.currentDpr;
  }

  /**
   * Adapts DPR only after sustained slow frames (24+ consecutive > 38ms)
   * or sustained fast frames (90+ consecutive < 18ms).
   */
  public recordFrame(frameMs: number): { dpr: number; changed: boolean } {
    const preset = QUALITY_PRESETS[this.tier];
    const ceiling = Math.min(
      typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1.5,
      preset.dprCap
    );
    const floor = preset.dprFloor;

    if (frameMs > 38) {
      this.slowFrames++;
      this.fastFrames = 0;
      if (this.slowFrames >= 24) {
        this.slowFrames = 0;
        const next = Math.max(floor, Number((this.currentDpr - 0.15).toFixed(2)));
        if (next !== this.currentDpr) {
          this.currentDpr = next;
          return { dpr: this.currentDpr, changed: true };
        }
      }
    } else if (frameMs < 18) {
      this.fastFrames++;
      this.slowFrames = 0;
      if (this.fastFrames >= 90) {
        this.fastFrames = 0;
        const next = Math.min(ceiling, Number((this.currentDpr + 0.1).toFixed(2)));
        if (next !== this.currentDpr) {
          this.currentDpr = next;
          return { dpr: this.currentDpr, changed: true };
        }
      }
    } else {
      this.slowFrames = Math.max(0, this.slowFrames - 1);
      this.fastFrames = Math.max(0, this.fastFrames - 1);
    }

    return { dpr: this.currentDpr, changed: false };
  }
}
