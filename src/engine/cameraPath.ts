import type { AspectBucket, CameraKeyframe } from "@/config/chapters";
import { sampleCameraPose } from "./rail";

export interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export function createInitialCameraState(aspectBucket: AspectBucket): CameraState {
  const initial = sampleCameraPose(0, aspectBucket);
  return {
    position: [...initial.position],
    target: [...initial.target],
    fov: initial.fov ?? 42,
  };
}

/**
 * Frame-rate independent exponential damping toward target camera pose.
 * Damping factor k=8.5 (~0.10-0.12 feel at 60fps).
 */
export function dampCameraState(
  current: CameraState,
  target: CameraKeyframe,
  dtSeconds: number,
  reducedMotion: boolean,
  k = 8.5
): CameraState {
  const clampedDt = Math.min(0.1, Math.max(0, dtSeconds));
  const alpha = reducedMotion ? 1 : 1 - Math.exp(-k * clampedDt);
  const targetFov = target.fov ?? 42;

  return {
    position: [
      current.position[0] + (target.position[0] - current.position[0]) * alpha,
      current.position[1] + (target.position[1] - current.position[1]) * alpha,
      current.position[2] + (target.position[2] - current.position[2]) * alpha,
    ],
    target: [
      current.target[0] + (target.target[0] - current.target[0]) * alpha,
      current.target[1] + (target.target[1] - current.target[1]) * alpha,
      current.target[2] + (target.target[2] - current.target[2]) * alpha,
    ],
    fov: current.fov + (targetFov - current.fov) * alpha,
  };
}
