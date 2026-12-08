"use client";

import React from "react";
import { useUIStore } from "@/stores/uiStore";

export function ReducedMotionToggle() {
  const reducedMotion = useUIStore((s) => s.reducedMotion);
  const setReducedMotion = useUIStore((s) => s.setReducedMotion);

  return (
    <button
      type="button"
      onClick={() => setReducedMotion(!reducedMotion, true)}
      aria-pressed={reducedMotion}
      className="flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-full border border-[#C49A45]/80 bg-[#310E17]/90 px-3 py-1.5 text-xs font-semibold text-[#FFF8E9] shadow-sm backdrop-blur-md transition hover:bg-[#651C27]"
    >
      <span aria-hidden="true">{reducedMotion ? "⏸" : "✦"}</span>
      <span className="hidden sm:inline">
        {reducedMotion ? "Reduced Motion" : "Motion"}
      </span>
      <span className="sr-only sm:hidden">
        {reducedMotion ? "Reduced Motion" : "Motion"}
      </span>
    </button>
  );
}
