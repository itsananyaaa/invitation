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
      className="pointer-events-none relative z-10 flex flex-col justify-end"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="cinema-scrim-bottom pointer-events-auto w-full px-4 pb-24 pt-20 text-center text-[#FFF8E9]">
        <div className="mx-auto max-w-2xl">
          <p className="cinema-text-shadow text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E6C98A]">
            Chapter 03 · Nilavilakku &amp; Nirapara
          </p>
          <h2 className="font-display cinema-title-shadow mt-1.5 text-3xl font-semibold text-[#FFF8E9] sm:text-5xl">
            Step in with us
          </h2>
          <p className="cinema-text-shadow mx-auto mt-2.5 max-w-xl text-xs leading-relaxed text-[#FFF8E9] sm:text-sm">
            In many Kerala weddings, families welcome guests across the timber threshold with
            a lit brass nilavilakku, a nirapara brimming with paddy, and thalappoli plates
            bearing warm flames and flowers.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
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
      </div>
    </section>
  );
}
