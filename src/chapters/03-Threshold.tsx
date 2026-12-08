"use client";

import React from "react";
import { CHAPTERS } from "@/config/chapters";
import { audioManager } from "@/engine/audio";
import { Button } from "@/components/ui/Button";
import { useUIStore } from "@/stores/uiStore";

export function ThresholdChapter() {
  const chapter = CHAPTERS[2]!;
  const lampLit = useUIStore((s) => s.thresholdLampLit);
  const lightLamp = useUIStore((s) => s.lightThresholdLamp);
  const ringBell = useUIStore((s) => s.ringThresholdBell);
  const unlockAudio = useUIStore((s) => s.unlockAudio);

  const handleLight = () => {
    lightLamp();
  };

  const handleBell = () => {
    unlockAudio();
    const muted = useUIStore.getState().muted;
    audioManager.unlockAndSync(muted);
    ringBell();
    audioManager.playBellChime();
  };

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end px-4 pb-20 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto max-w-xl rounded-2xl border border-[#C49A45]/80 bg-[#310E17]/84 px-5 py-4 text-[#FFF8E9] shadow-xl backdrop-blur-md">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E6C98A]">
          Chapter 03 · Nilavilakku &amp; Nirapara
        </p>
        <h2 className="font-display mt-1 text-2xl font-semibold text-[#FFF8E9] sm:text-3xl">
          Step in with us
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#FFF8E9]/95 sm:text-sm">
          In many Kerala weddings, families welcome guests across the timber threshold with
          a lit brass nilavilakku, a nirapara brimming with paddy, and thalappoli plates
          bearing warm flames and flowers.
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-3">
          <Button
            onClick={handleLight}
            variant={lampLit ? "secondary" : "primary"}
            aria-pressed={lampLit}
          >
            {lampLit ? "Lamp Lit · Turn Off" : "Light the lamp"}
          </Button>
          <Button onClick={handleBell} variant="secondary">
            Ring temple bell
          </Button>
        </div>
      </div>
    </section>
  );
}
