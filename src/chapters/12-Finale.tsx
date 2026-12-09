"use client";

import React from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { Button } from "@/components/ui/Button";
import { MalayalamLabel } from "@/components/ui/MalayalamLabel";
import { useUIStore } from "@/stores/uiStore";

interface FinaleProps {
  onReturnBeginning: () => void;
}

export function FinaleChapter({ onReturnBeginning }: FinaleProps) {
  const chapter = CHAPTERS[11]!;
  const waveStarted = useUIStore((s) => s.finaleWaveStarted);
  const allLit = useUIStore((s) => s.finaleAllLit);
  const triggerWave = useUIStore((s) => s.triggerFinaleWave);
  const resetAll = useUIStore((s) => s.resetAllInteractions);

  const handleReturn = () => {
    resetAll();
    onReturnBeginning();
  };

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 pb-16 pt-8 text-center text-[#FFF8E9]">
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center rounded-3xl bg-[radial-gradient(ellipse_at_center,rgba(20,6,9,0.72)_0%,rgba(20,6,9,0.32)_58%,transparent_88%)] px-6 py-10 text-center">
          <p className="cinema-text-shadow text-xs font-semibold uppercase tracking-[0.28em] text-[#E6C98A]">
            Chapter 12 · Vilakkumadam &amp; Courtyard Lamps
          </p>
          <h2 className="font-display cinema-title-shadow mt-2 text-4xl font-semibold text-[#FFF8E9] sm:text-6xl">
            With love and gratitude, {weddingConfig.couple.bride.display} &amp;{" "}
            {weddingConfig.couple.groom.display}
          </h2>
          <div className="cinema-text-shadow mt-2 flex items-center justify-center gap-4 text-base text-[#E6C98A]">
            <MalayalamLabel ml={weddingConfig.couple.bride.ml} />
            <span aria-hidden="true" className="text-xs text-[#C49A45]">
              ✦
            </span>
            <MalayalamLabel ml={weddingConfig.couple.groom.ml} />
          </div>

          <p className="cinema-text-shadow mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#FFF8E9]/95 sm:text-base">
            {weddingConfig.couple.closingLine}
          </p>

          <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-3">
            {!waveStarted && (
              <Button onClick={triggerWave} variant="primary">
                Light the first lamp ✦
              </Button>
            )}
            {waveStarted && (
              <span className="rounded-full border border-[#C49A45] bg-[#651C27]/85 px-4 py-2 text-xs font-semibold text-[#FFF8E9]">
                {allLit ? "All lamps lit across the courtyard ✦" : "Lighting courtyard lamps..."}
              </span>
            )}
            <Button onClick={handleReturn} variant="secondary">
              Return to the beginning ↑
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
