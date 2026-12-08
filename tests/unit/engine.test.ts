import { describe, expect, it } from "vitest";
import {
  computeRailPosition,
  getAspectBucket,
  interpolateTimeOfDay,
  sampleCameraPose,
  type MeasuredChapter,
} from "@/engine/rail";
import { createInitialCameraState, dampCameraState } from "@/engine/cameraPath";
import { computeWorldWindow } from "@/engine/sceneManager";
import { SustainedPerfGovernor } from "@/engine/perfGovernor";

describe("scroll rail, camera, world window & perf governor", () => {
  const sections: MeasuredChapter[] = [
    { index: 0, id: "01", slug: "opening", start: 0, stickyEnd: 1000, end: 1000, sticky: false },
    { index: 1, id: "02", slug: "arrival", start: 1000, stickyEnd: 2000, end: 2500, sticky: true },
  ];

  it("maps scrollY smoothly in forward and reverse across sticky spans", () => {
    expect(computeRailPosition(0, sections)).toBeCloseTo(0);
    expect(computeRailPosition(500, sections)).toBeCloseTo(0.5);
    expect(computeRailPosition(1000, sections)).toBeCloseTo(1.0);
    expect(computeRailPosition(2000, sections)).toBeCloseTo(1.9);
    expect(computeRailPosition(2250, sections)).toBeCloseTo(1.95);
    expect(computeRailPosition(2500, sections)).toBeCloseTo(2.0);
    // Reverse check
    expect(computeRailPosition(1500, sections)).toBeCloseTo(1.45);
  });

  it("classifies aspect buckets and samples finite camera poses", () => {
    expect(getAspectBucket(390, 844)).toBe("portrait");
    expect(getAspectBucket(1440, 900)).toBe("landscape");
    expect(getAspectBucket(2560, 1080)).toBe("ultrawide");

    for (const bucket of ["portrait", "landscape", "ultrawide"] as const) {
      for (let r = 0; r <= 11.9; r += 0.5) {
        const pose = sampleCameraPose(r, bucket);
        expect(pose.position.every(Number.isFinite)).toBe(true);
        expect(pose.target.every(Number.isFinite)).toBe(true);
      }
    }
  });

  it("damps camera state smoothly toward target without NaN", () => {
    const start = createInitialCameraState("landscape");
    const target = sampleCameraPose(1.5, "landscape");
    const step1 = dampCameraState(start, target, 0.016, false);
    expect(step1.position[1]).toBeLessThan(start.position[1]);
    expect(step1.position[1]).toBeGreaterThan(target.position[1]);

    const instant = dampCameraState(start, target, 0.016, true);
    expect(instant.position).toEqual(target.position);
  });

  it("interpolates timeOfDay monotonically from 0 to 1", () => {
    expect(interpolateTimeOfDay(0)).toBe(0);
    expect(interpolateTimeOfDay(5.5)).toBeGreaterThan(0.5);
    expect(interpolateTimeOfDay(11.99)).toBeCloseTo(1, 1);
  });

  it("mounts only current + retention window worlds", () => {
    const w0 = computeWorldWindow(0);
    expect(w0.activeWorld).toBe("dawn");
    expect(w0.mountedWorlds.has("dawn")).toBe(true);
    expect(w0.mountedWorlds.has("threshold")).toBe(true);
    expect(w0.mountedWorlds.has("night")).toBe(false);
  });

  it("only lowers DPR after sustained slow frames, ignoring single spikes", () => {
    Object.defineProperty(window, "devicePixelRatio", { value: 2, configurable: true });
    const gov = new SustainedPerfGovernor("high");
    const initial = gov.getDpr();
    expect(initial).toBe(2);
    // Single slow spike does not trigger DPR drop
    expect(gov.recordFrame(65).changed).toBe(false);
    expect(gov.getDpr()).toBe(initial);

    // 25 sustained slow frames lowers DPR
    let lowered = false;
    for (let i = 0; i < 25; i++) {
      if (gov.recordFrame(50).changed) lowered = true;
    }
    expect(lowered).toBe(true);
    expect(gov.getDpr()).toBeLessThan(initial);
  });
});
