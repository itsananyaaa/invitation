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
      className="pointer-events-none relative z-10 flex flex-col justify-end px-4 pb-24 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto max-w-xl rounded-2xl border border-[#C49A45]/80 bg-[#FFF8E9]/92 px-6 py-6 shadow-xl backdrop-blur-md">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#651C27]">
          Chapter 03 · Nilavilakku &amp; Nirapara
        </p>
        <h2 className="font-display mt-1.5 text-3xl font-semibold text-[#310E17] sm:text-4xl">
          Step in with us
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#493022] sm:text-base">
          In many Kerala weddings, families welcome guests across the timber threshold with
          a lit brass nilavilakku, a nirapara brimming with paddy, and thalappoli plates
          bearing warm flames and flowers.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            onClick={handleLight}
            variant={lampLit ? "secondary" : "primary"}
            aria-pressed={lampLit}
          >
            {lampLit ? "Lamp Lit ✓" : "Light the lamp"}
          </Button>
          <Button onClick={handleBell} variant="secondary">
            Ring temple bell
          </Button>
        </div>
      </div>
    </section>
  );
}
