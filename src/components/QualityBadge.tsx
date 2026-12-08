"use client";

import React, { useEffect, useState } from "react";
import type { QualityTier } from "@/config/quality";
import { useUIStore } from "@/stores/uiStore";

export function QualityBadge() {
  const qualityTier = useUIStore((s) => s.qualityTier);
  const setQualityTier = useUIStore((s) => s.setQualityTier);
  const metrics = useUIStore((s) => s.debugMetrics);
  const posterMode = useUIStore((s) => s.posterMode);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isDev = process.env.NODE_ENV !== "production";
    const hasParam =
      typeof window !== "undefined" && window.location.search.includes("debug=1");
    setVisible(isDev || hasParam);
  }, []);

  if (!visible) return null;

  return (
    <aside
      aria-label="Renderer debug telemetry"
      className="fixed bottom-20 right-3 z-40 rounded-lg border border-[#C49A45]/70 bg-[#310E17]/90 p-2.5 font-mono text-[11px] text-[#FFF8E9] shadow-lg backdrop-blur-sm"
    >
      <div className="mb-1 flex items-center justify-between gap-3">
        <span className="font-semibold text-[#E6C98A]">
          {posterMode ? "POSTER MODE" : `TIER: ${qualityTier.toUpperCase()}`}
        </span>
        <div className="flex gap-1">
          {(["low", "mid", "high"] as QualityTier[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setQualityTier(t)}
              className={`rounded px-1.5 py-0.5 text-[10px] uppercase ${
                qualityTier === t ? "bg-[#C49A45] text-[#310E17]" : "bg-[#651C27]/70"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10px] text-[#D9C5A0]">
        <span>rail: {metrics.rail}</span>
        <span>tod: {metrics.timeOfDay}</span>
        <span>fps: {metrics.fps}</span>
        <span>dpr: {metrics.dpr}</span>
        <span>calls: {metrics.drawCalls}</span>
        <span>tris: {metrics.triangles}</span>
        <span>tex: {metrics.textures}</span>
        <span>geo: {metrics.geometries}</span>
      </div>
    </aside>
  );
}
