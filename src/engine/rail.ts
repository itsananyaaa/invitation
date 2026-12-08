import type { AspectBucket, CameraKeyframe, ChapterDefinition } from "@/config/chapters";
import { CHAPTERS } from "@/config/chapters";

export interface MeasuredChapter {
  index: number;
  id: string;
  slug: string;
  start: number;
  stickyEnd: number;
  end: number;
  sticky: boolean;
}

export function getAspectBucket(width: number, height: number): AspectBucket {
  if (height <= 0) return "landscape";
  const ratio = width / height;
  if (ratio < 0.75) return "portrait";
  if (ratio > 1.9) return "ultrawide";
  return "landscape";
}

export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  if (Math.abs(inMax - inMin) < 1e-6) return outMin;
  const t = Math.max(0, Math.min(1, (value - inMin) / (inMax - inMin)));
  return outMin + t * (outMax - outMin);
}

/**
 * Pure function mapping document scrollY onto continuous rail progress [-1, CHAPTERS.length].
 * Preserves reference architecture:
 * - Before first chapter: -1 -> 0
 * - Sticky chapter: 0 -> 0.9 across sticky span, 0.9 -> 1.0 across exit tail
 * - Plain chapter: 0 -> 1.0 across span
 */
export function computeRailPosition(
  scrollY: number,
  sections: readonly MeasuredChapter[]
): number {
  if (sections.length === 0) return 0;
  const first = sections[0]!;
  if (scrollY < first.start) {
    return mapRange(scrollY, 0, first.start, -1, 0);
  }

  let active = first;
  for (let i = sections.length - 1; i >= 0; i--) {
    const sec = sections[i]!;
    if (scrollY >= sec.start) {
      active = sec;
      break;
    }
  }

  if (active.sticky) {
    if (scrollY <= active.stickyEnd) {
      return active.index + mapRange(scrollY, active.start, active.stickyEnd, 0, 0.9);
    }
    return active.index + mapRange(scrollY, active.stickyEnd, active.end, 0.9, 1);
  }

  return active.index + mapRange(scrollY, active.start, active.end, 0, 1);
}

export function measureChapterBounds(viewportHeight: number): MeasuredChapter[] {
  const vh = Math.max(320, viewportHeight);
  const measured: MeasuredChapter[] = [];

  for (const ch of CHAPTERS) {
    const el = document.getElementById(ch.slug);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const start = rect.top + window.scrollY;
    const height = Math.max(vh, rect.height);
    const end = start + height;
    const stickyEnd = ch.sticky ? start + Math.max(0, height - vh) : end;
    measured.push({
      index: ch.index,
      id: ch.id,
      slug: ch.slug,
      start,
      stickyEnd,
      end,
      sticky: ch.sticky,
    });
  }

  return measured;
}

export function interpolateTimeOfDay(
  railProgress: number,
  chapters: readonly ChapterDefinition[] = CHAPTERS
): number {
  if (chapters.length === 0) return 0;
  if (railProgress <= 0) {
    return chapters[0]!.timeOfDay[0];
  }
  const idx = Math.min(chapters.length - 1, Math.max(0, Math.floor(railProgress)));
  const localT = Math.max(0, Math.min(1, railProgress - idx));
  const [startTod, endTod] = chapters[idx]!.timeOfDay;
  return startTod + (endTod - startTod) * localT;
}

export function sampleCameraPose(
  railProgress: number,
  aspectBucket: AspectBucket,
  chapters: readonly ChapterDefinition[] = CHAPTERS
): CameraKeyframe {
  const clamped = Math.max(0, Math.min(chapters.length - 0.0001, railProgress));
  const idx = Math.floor(clamped);
  const t = clamped - idx;
  const ch = chapters[idx] ?? chapters[0]!;
  const [kfStart, kfEnd] = ch.keyframes[aspectBucket];

  // Smooth Hermite ease between chapter entry & exit keyframes
  const smoothT = t * t * (3 - 2 * t);

  const lerp3 = (
    a: [number, number, number],
    b: [number, number, number],
    k: number
  ): [number, number, number] => [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];

  const fovA = kfStart.fov ?? 42;
  const fovB = kfEnd.fov ?? 42;

  return {
    position: lerp3(kfStart.position, kfEnd.position, smoothT),
    target: lerp3(kfStart.target, kfEnd.target, smoothT),
    fov: fovA + (fovB - fovA) * smoothT,
  };
}
