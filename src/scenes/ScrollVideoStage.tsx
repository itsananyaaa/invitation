"use client";

import React, { useEffect, useRef } from "react";
import { useUIStore } from "@/stores/uiStore";

const TOTAL_FRAMES = 240;
const COLS = 2;
const ROWS = 2;
const PER_SHEET = COLS * ROWS; // 4 frames per 2x2 sheet
const TOTAL_SHEETS = Math.ceil(TOTAL_FRAMES / PER_SHEET); // 60 sheets
const CELL_W = 1280;
const CELL_H = 720;
const VIDEO_DURATION_SEC = 40.0;

/**
 * Exact piecewise mapping between vertical rail progress [0..12] and timestamps
 * in our continuous 40-second Guruvayur-to-Vilakkumadam video so every chapter
 * aligns to its matching cinematic scene.
 */
const RAIL_ANCHORS: ReadonlyArray<readonly [number, number]> = [
  [0.0, 0.0], // Ch01 Opening: Guruvayur dawn wide courtyard
  [1.0, 1.4], // Ch02 Arrival: forecourt approach toward Kizhakkenada & Deepastambham
  [2.0, 3.8], // Ch03 Threshold: carved doors, temple bells, Nilavilakku & Nirapara
  [3.0, 6.2], // Ch04 Heritage Hall: Nalukettu courtyard & flowing Kasavu scrolls
  [4.0, 11.2], // Ch05 Our Story: Hanging Polaroid couple memory veranda
  [5.0, 15.6], // Ch06 Muhurtham: Mandapam arch, vazha stalks & 5-wick Nilavilakku
  [6.0, 18.8], // Ch07 Celebrations: Silk celebration banners & sunlit hall
  [7.0, 21.3], // Ch08 Venue: Hammered brass architectural diorama
  [8.0, 23.6], // Ch09 Kalyana Sadya: Full banana leaf feast & Palada Payasam pour
  [9.0, 30.2], // Ch10 RSVP: Rosewood twilight writing desk & wax seal
  [10.0, 32.6], // Ch11 Blessings: Dusk/night temple kulam pond & floating oil lamps
  [11.0, 35.6], // Ch12 Finale: Crane-up Vilakkumadam lamp wall & blazing Deepastambham
  [12.0, 39.8], // Finale end tableau: thousand lamps & cascading jasmine petals
];

function railToVideoTime(rail: number): number {
  const clamped = Math.max(0, Math.min(12, rail));
  for (let i = 0; i < RAIL_ANCHORS.length - 1; i++) {
    const [r0, t0] = RAIL_ANCHORS[i]!;
    const [r1, t1] = RAIL_ANCHORS[i + 1]!;
    if (clamped >= r0 && clamped <= r1) {
      const f = (clamped - r0) / Math.max(0.0001, r1 - r0);
      return t0 + f * (t1 - t0);
    }
  }
  return 39.8;
}

// Module-level image pool + load version so sheets stay cached across forward/reverse scroll
const SHEET_CACHE = new Map<number, HTMLImageElement>();
let sheetLoadVersion = 0;
let priorityLoaderRunning = false;

function sheetUrl(idx: number): string {
  return `/videos/sheets/master-${String(idx).padStart(2, "0")}.webp`;
}

function ensureSheetLoaded(idx: number): HTMLImageElement {
  const existing = SHEET_CACHE.get(idx);
  if (existing) return existing;

  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    sheetLoadVersion++;
    if (idx === 0) {
      useUIStore.getState().setTempleReady(true);
    }
  };
  img.src = sheetUrl(idx);
  SHEET_CACHE.set(idx, img);
  return img;
}

function startPriorityPreloader() {
  if (priorityLoaderRunning || typeof window === "undefined") return;
  priorityLoaderRunning = true;

  // Immediately warm opening hero sheets (0..4) for zero-delay entrance clarity
  for (let i = 0; i <= 4 && i < TOTAL_SHEETS; i++) {
    ensureSheetLoaded(i);
  }

  // Stream remaining sheets cleanly in small waves prioritizing nearest to current rail
  const loadBatch = () => {
    if (SHEET_CACHE.size >= TOTAL_SHEETS) return;
    const currentRail = useUIStore.getState().railProgress;
    const centerFrame = Math.floor(
      (railToVideoTime(currentRail) / VIDEO_DURATION_SEC) * (TOTAL_FRAMES - 1)
    );
    const centerSheet = Math.floor(centerFrame / PER_SHEET);

    const remaining: number[] = [];
    for (let s = 0; s < TOTAL_SHEETS; s++) {
      if (!SHEET_CACHE.has(s)) remaining.push(s);
    }
    if (remaining.length === 0) return;

    remaining.sort((a, b) => Math.abs(a - centerSheet) - Math.abs(b - centerSheet));
    const batch = remaining.slice(0, 4);
    let pending = batch.length;
    for (const idx of batch) {
      const img = ensureSheetLoaded(idx);
      const done = () => {
        pending--;
        if (pending === 0) {
          window.setTimeout(loadBatch, 25);
        }
      };
      if (img.complete) done();
      else {
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      }
    }
  };

  window.setTimeout(loadBatch, 120);
}

function findNearestReadySheet(targetSheet: number): { sheet: number; cell: number } | null {
  const exact = SHEET_CACHE.get(targetSheet);
  if (exact && exact.complete && exact.naturalWidth > 0) {
    return null;
  }
  for (let offset = 1; offset < TOTAL_SHEETS; offset++) {
    const prev = targetSheet - offset;
    if (prev >= 0) {
      const img = SHEET_CACHE.get(prev);
      if (img && img.complete && img.naturalWidth > 0) {
        return { sheet: prev, cell: PER_SHEET - 1 };
      }
    }
    const next = targetSheet + offset;
    if (next < TOTAL_SHEETS) {
      const img = SHEET_CACHE.get(next);
      if (img && img.complete && img.naturalWidth > 0) {
        return { sheet: next, cell: 0 };
      }
    }
  }
  return null;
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
  alpha: number,
  panX = 0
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

  // Slight overscan when horizontal diorama panning is active so edges never expose background
  if (panX !== 0) {
    const extra = Math.abs(panX) * 2 + 24;
    const scale = (dw + extra) / dw;
    dw *= scale;
    dh *= scale;
    dx = (cw - dw) / 2 + panX;
    dy = (ch - dh) / 2;
  }

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}

export function ScrollVideoStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterMode = useUIStore((s) => s.posterMode);
  const dampedRailRef = useRef(0);
  const lastFrameTimeRef = useRef(0);

  useEffect(() => {
    if (posterMode) return;
    startPriorityPreloader();
  }, [posterMode]);

  useEffect(() => {
    if (posterMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      // Render at native display DPR up to 2.0 for crystal clarity on Retina/HiDPI displays
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      const targetRail = Math.max(0, Math.min(12, state.railProgress));
      const reduced = state.reducedMotion;

      if (reduced || Math.abs(targetRail - dampedRailRef.current) > 2.2) {
        dampedRailRef.current = reduced
          ? targetRail
          : dampedRailRef.current + (targetRail - dampedRailRef.current) * 0.42;
      } else {
        const alpha = 1 - Math.exp(-10.5 * dt);
        dampedRailRef.current += (targetRail - dampedRailRef.current) * alpha;
      }

      const rail = dampedRailRef.current;
      const cw = canvas.width;
      const ch = canvas.height;

      const dioramaPan =
        rail >= 6.7 && rail <= 8.2 ? Math.sin(state.venueRotationRad) * (cw * 0.032) : 0;

      const drawKey = `${rail.toFixed(4)}|${cw}x${ch}|${sheetLoadVersion}|${state.thresholdLampLit}|${state.muhurthamLitWicks.length}|${state.activeEventTint}|${dioramaPan.toFixed(1)}|${state.finaleWaveStarted}`;

      if (drawKey !== lastDrawKey) {
        lastDrawKey = drawKey;

        const videoSec = railToVideoTime(rail);
        const norm = Math.max(0, Math.min(1, videoSec / VIDEO_DURATION_SEC));
        const frameFloat = norm * (TOTAL_FRAMES - 1);
        const f0 = Math.floor(frameFloat);
        const f1 = Math.min(TOTAL_FRAMES - 1, f0 + 1);
        const blend = reduced ? 0 : frameFloat - f0;

        // Immediately prioritize exact sheets needed for current scroll position
        const s0 = Math.floor(f0 / PER_SHEET);
        const s1 = Math.floor(f1 / PER_SHEET);
        ensureSheetLoaded(s0);
        if (s1 !== s0) ensureSheetLoaded(s1);
        if (s0 + 1 < TOTAL_SHEETS) ensureSheetLoaded(s0 + 1);
        if (s0 - 1 >= 0) ensureSheetLoaded(s0 - 1);

        ctx.clearRect(0, 0, cw, ch);

        const drawFrame = (frameIdx: number, alpha: number) => {
          const sheetIdx = Math.floor(frameIdx / PER_SHEET);
          const cellIdx = frameIdx % PER_SHEET;
          const img = SHEET_CACHE.get(sheetIdx);

          if (img && img.complete && img.naturalWidth > 0) {
            const col = cellIdx % COLS;
            const row = Math.floor(cellIdx / COLS);
            drawCoverImageFrame(
              ctx,
              img,
              col * CELL_W,
              row * CELL_H,
              CELL_W,
              CELL_H,
              cw,
              ch,
              alpha,
              dioramaPan
            );
            return true;
          }

          // Smooth fallback to nearest already-decoded sheet while fast scrolling so frame never blanks
          const fallback = findNearestReadySheet(sheetIdx);
          if (fallback) {
            const fbImg = SHEET_CACHE.get(fallback.sheet);
            if (fbImg) {
              const col = fallback.cell % COLS;
              const row = Math.floor(fallback.cell / COLS);
              drawCoverImageFrame(
                ctx,
                fbImg,
                col * CELL_W,
                row * CELL_H,
                CELL_W,
                CELL_H,
                cw,
                ch,
                alpha,
                dioramaPan
              );
              return true;
            }
          }
          return false;
        };

        drawFrame(f0, 1);
        if (blend > 0.02 && f1 !== f0) {
          drawFrame(f1, blend);
        }

        // Interactive golden lamp flare overlay for Threshold (Ch3) & Muhurtham (Ch6)
        if (
          (rail >= 1.8 && rail <= 3.1 && state.thresholdLampLit) ||
          (rail >= 4.8 && rail <= 6.2 && state.muhurthamLitWicks.length > 0) ||
          (rail >= 10.9 && state.finaleWaveStarted)
        ) {
          const glowStrength =
            rail >= 10.9
              ? 0.2
              : rail >= 4.8
                ? 0.08 + (state.muhurthamLitWicks.length / 5) * 0.16
                : 0.16;
          const grad = ctx.createRadialGradient(
            cw * 0.5,
            ch * 0.54,
            10,
            cw * 0.5,
            ch * 0.54,
            Math.max(cw, ch) * 0.36
          );
          grad.addColorStop(0, `rgba(255, 224, 138, ${glowStrength})`);
          grad.addColorStop(1, "rgba(255, 184, 77, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, cw, ch);
        }

        // Subtle celebration silk tint wash in Ch7
        if (rail >= 5.9 && rail <= 7.0) {
          ctx.save();
          ctx.globalAlpha = 0.12;
          ctx.fillStyle = state.activeEventTint;
          ctx.fillRect(0, 0, cw, ch);
          ctx.restore();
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
      className="pointer-events-none fixed inset-0 z-[1] h-[100dvh] w-full"
    />
  );
}
