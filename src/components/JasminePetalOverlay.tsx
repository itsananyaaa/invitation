"use client";

import React, { useEffect, useRef } from "react";
import { useUIStore } from "@/stores/uiStore";

interface PetalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  swayPhase: number;
  goldTint: boolean;
  alpha: number;
}

/**
 * Renders full-viewport tumbling white jasmine petals & golden sparkles
 * whenever the visitor triggers "Shower jasmine petals" (or gently across celebrations).
 */
export function JasminePetalOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstSeq = useUIStore((s) => s.petalBurstSeq);
  const reducedMotion = useUIStore((s) => s.reducedMotion);
  const particlesRef = useRef<PetalParticle[]>([]);
  const lastBurstRef = useRef(0);

  useEffect(() => {
    if (burstSeq === lastBurstRef.current) return;
    lastBurstRef.current = burstSeq;

    const w = typeof window !== "undefined" ? window.innerWidth : 1280;
    const count = reducedMotion ? 16 : 68;
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x: Math.random() * w,
        y: -20 - Math.random() * 240,
        vx: (Math.random() - 0.5) * 65,
        vy: 110 + Math.random() * 145,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 4.5,
        size: 6 + Math.random() * 9,
        swayPhase: Math.random() * Math.PI * 2,
        goldTint: i % 6 === 0,
        alpha: 0.92,
      });
    }
  }, [burstSeq, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const list = particlesRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      ctx.clearRect(0, 0, vw, vh);

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]!;
        p.swayPhase += dt * 3.2;
        p.x += (p.vx + Math.sin(p.swayPhase) * 32) * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        if (p.y > vh * 0.78) {
          p.alpha = Math.max(0, p.alpha - dt * 1.4);
        }

        if (p.y > vh + 40 || p.alpha <= 0.01) {
          list.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.goldTint ? "#E6C98A" : "#FFF8E9";
        ctx.strokeStyle = "rgba(196, 154, 69, 0.35)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="jasmine-petal-overlay"
      className="pointer-events-none fixed inset-0 z-30 h-[100dvh] w-full"
    />
  );
}
