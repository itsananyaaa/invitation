"use client";

import React from "react";
import { weddingConfig } from "@/config/wedding.config";
import { useUIStore } from "@/stores/uiStore";

export function MuteToggle() {
  const muted = useUIStore((s) => s.muted);
  const toggleMute = useUIStore((s) => s.toggleMute);

  if (!weddingConfig.features.audio) return null;

  return (
    <button
      type="button"
      onClick={toggleMute}
      aria-pressed={!muted}
      title="Most Beautiful Indian Wedding Classical Instrumental — Sitar & Flute"
      className="flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-full border border-[#C49A45]/80 bg-[#310E17]/90 px-3 py-1.5 text-xs font-semibold text-[#FFF8E9] shadow-sm backdrop-blur-md transition hover:bg-[#651C27]"
    >
      <span aria-hidden="true">{muted ? "🔇" : "🎵"}</span>
      <span className="hidden sm:inline">{muted ? "Music Off" : "Sitar & Flute"}</span>
      <span className="sr-only sm:hidden">{muted ? "Music Off" : "Sitar & Flute On"}</span>
    </button>
  );
}
