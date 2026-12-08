"use client";

import React, { useEffect, useRef } from "react";
import { useUIStore } from "@/stores/uiStore";

interface ClipConfig {
  id: "clip1" | "clip2" | "clip3";
  railStart: number;
  railEnd: number;
  fadeInEnd: number;
  fadeOutStart: number;
  totalFrames: number;
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  sheetCount: number;
}

const CLIPS: readonly ClipConfig[] = [
  {
    id: "clip1",
    railStart: 0.0,
    railEnd: 2.18,
    fadeInEnd: 0.0,
    fadeOutStart: 1.92,
    totalFrames: 96,
    cols: 4,
    rows: 4,
    cellW: 640,
    cellH: 360,
    sheetCount: 6,
  },
  {
    id: "clip2",
    railStart: 1.92,
    railEnd: 4.98,
    fadeInEnd: 2.18,
    fadeOutStart: 4.72,
    totalFrames: 96,
    cols: 4,
    rows: 4,
    cellW: 640,
    cellH: 360,
    sheetCount: 6,
  },
  {
    id: "clip3",
    railStart: 4.72,
    railEnd: 7.02,
    fadeInEnd: 4.98,
    fadeOutStart: 6.65,
    totalFrames: 96,
    cols: 4,
    rows: 4,
    cellW: 640,
    cellH: 360,
    sheetCount: 6,
  },
];

// Module-level image cache so sprite sheets remain warm across any scroll or resize
const SHEET_CACHE: Record<string, HTMLImageElement[]> = {};
let sheetLoadCounter = 0;

function computeClipOpacity(clip: ClipConfig, rail: number): number {
  if (rail < clip.railStart || rail > clip.railEnd) return 0;
  if (clip.fadeInEnd > clip.railStart && rail < clip.fadeInEnd) {
    return (rail - clip.railStart) / (clip.fadeInEnd - clip.railStart);
  }
  if (rail > clip.fadeOutStart) {
    return Math.max(0, 1 - (rail - clip.fadeOutStart) / (clip.railEnd - clip.fadeOutStart));
  }
  return 1;
}

function drawCoverImageFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  cw: number,
  ch: number,
  alpha: number
) {
  if (alpha <= 0.005 || !img.complete || img.naturalWidth === 0) return;
  const imgAspect = sw / sh;
  const canvasAspect = cw / ch;
  let dw = cw;
  let dh = ch;
  let dx = 0;
  let dy = 0;

  if (canvasAspect > imgAspect) {
    dw = cw;
    dh = cw / imgAspect;
    dy = (ch - dh) / 2;
  } else {
    dh = ch;
    dw = ch * imgAspect;
    dx = (cw - dw) / 2;
  }

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}

export function ScrollVideoStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterMode = useUIStore((s) => s.posterMode);
  const dampedRailRef = useRef(0);
  const lastFrameTimeRef = useRef(0);

  // Preload WebP sheets cleanly once into module cache
  useEffect(() => {
    if (posterMode) return;
    for (const clip of CLIPS) {
      if (SHEET_CACHE[clip.id]) {
        if (clip.id === "clip1" && SHEET_CACHE[clip.id]?.[0]?.complete) {
          useUIStore.getState().setTempleReady(true);
        }
        continue;
      }
      const arr: HTMLImageElement[] = [];
      for (let s = 0; s < clip.sheetCount; s++) {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          sheetLoadCounter++;
          if (clip.id === "clip1" && s === 0) {
            useUIStore.getState().setTempleReady(true);
          }
        };
        img.src = `/videos/sheets/${clip.id}-${s}.webp`;
        arr.push(img);
      }
      SHEET_CACHE[clip.id] = arr;
    }
  }, [posterMode]);

  useEffect(() => {
    if (posterMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let lastDrawKey = "";
    const render = (now: number) => {
      const dt = lastFrameTimeRef.current
        ? Math.min(0.08, (now - lastFrameTimeRef.current) / 1000)
        : 0.016;
      lastFrameTimeRef.current = now;

      const state = useUIStore.getState();
      const targetRail = Math.max(0, state.railProgress);
      const reduced = state.reducedMotion;

      if (reduced || Math.abs(targetRail - dampedRailRef.current) > 2.2) {
        // Keep forward/reverse chapter jumps responsive while damping smooth wheel travel
        dampedRailRef.current = reduced
          ? targetRail
          : dampedRailRef.current + (targetRail - dampedRailRef.current) * 0.42;
      } else {
        const alpha = 1 - Math.exp(-10.5 * dt);
        dampedRailRef.current += (targetRail - dampedRailRef.current) * alpha;
      }

      const rail = dampedRailRef.current;
      const inRange = rail <= 7.05;
      canvas.style.opacity = inRange ? "1" : "0";

      // Draw when in Chapters 1-7 range (never unmount <canvas>, so reverse scroll always restores seamlessly)
      if (inRange) {
        const cw = canvas.width;
        const ch = canvas.height;
        const drawKey = `${rail.toFixed(4)}|${cw}x${ch}|${sheetLoadCounter}|${state.thresholdLampLit}|${state.muhurthamLitWicks.length}|${state.activeEventTint}`;

        if (drawKey !== lastDrawKey) {
          lastDrawKey = drawKey;
          ctx.clearRect(0, 0, cw, ch);

          for (const clip of CLIPS) {
            const clipAlpha = computeClipOpacity(clip, rail);
            if (clipAlpha <= 0.005) continue;

            const norm = Math.max(
              0,
              Math.min(1, (rail - clip.railStart) / (clip.railEnd - clip.railStart))
            );
            const frameFloat = norm * (clip.totalFrames - 1);
            const f0 = Math.floor(frameFloat);
            const f1 = Math.min(clip.totalFrames - 1, f0 + 1);
            const blend = reduced ? 0 : frameFloat - f0;

            const perSheet = clip.cols * clip.rows;
            const sheets = SHEET_CACHE[clip.id];
            if (!sheets) continue;

            const drawFrameIndex = (frameIdx: number, alpha: number) => {
              const sheetIdx = Math.floor(frameIdx / perSheet);
              const cellIdx = frameIdx % perSheet;
              const col = cellIdx % clip.cols;
              const row = Math.floor(cellIdx / clip.cols);
              const img = sheets[sheetIdx];
              if (!img) return;
              drawCoverImageFrame(
                ctx,
                img,
                col * clip.cellW,
                row * clip.cellH,
                clip.cellW,
                clip.cellH,
                cw,
                ch,
                alpha
              );
            };

            drawFrameIndex(f0, clipAlpha);
            if (blend > 0.02 && f1 !== f0) {
              drawFrameIndex(f1, clipAlpha * blend);
            }
          }

          // Interactive golden lamp flare overlay for Threshold (Ch3) & Muhurtham (Ch6)
          if (
            (rail >= 1.9 && rail <= 3.1 && state.thresholdLampLit) ||
            (rail >= 4.9 && rail <= 6.2 && state.muhurthamLitWicks.length > 0)
          ) {
            const glowStrength =
              rail >= 4.9
                ? 0.08 + (state.muhurthamLitWicks.length / 5) * 0.16
                : 0.16;
            const grad = ctx.createRadialGradient(
              cw * 0.5,
              ch * 0.56,
              10,
              cw * 0.5,
              ch * 0.56,
              Math.max(cw, ch) * 0.34
            );
            grad.addColorStop(0, `rgba(255, 224, 138, ${glowStrength})`);
            grad.addColorStop(1, "rgba(255, 184, 77, 0)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, cw, ch);
          }

          // Subtle celebration tint wash in Ch7
          if (rail >= 5.9 && rail <= 6.95) {
            ctx.save();
            ctx.globalAlpha = 0.14;
            ctx.fillStyle = state.activeEventTint;
            ctx.fillRect(0, 0, cw, ch);
            ctx.restore();
          }
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [posterMode]);

  if (posterMode) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="scroll-video-stage"
      className="pointer-events-none fixed inset-0 z-[1] h-[100dvh] w-full transition-opacity duration-200"
    />
  );
}
