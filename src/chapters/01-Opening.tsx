"use client";

import React, { useEffect } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { audioManager } from "@/engine/audio";
import { formatISTDate } from "@/lib/time";
import { Button } from "@/components/ui/Button";
import { MalayalamLabel } from "@/components/ui/MalayalamLabel";
import { useUIStore } from "@/stores/uiStore";

interface OpeningProps {
  onEnter: () => void;
}

export function OpeningChapter({ onEnter }: OpeningProps) {
  const chapter = CHAPTERS[0]!;
  const unlockAudio = useUIStore((s) => s.unlockAudio);
  const setIntroPhase = useUIStore((s) => s.setIntroPhase);
  const templeReady = useUIStore((s) => s.templeReady);

  const startISO = unwrap(weddingConfig.schedule.muhurtham.startISO);
  const dateDisplay = startISO ? formatISTDate(startISO) : "Date to be announced";

  useEffect(() => {
    const minTimer = window.setTimeout(() => {
      if (templeReady) setIntroPhase("exploring");
    }, 600);
    const maxTimer = window.setTimeout(() => {
      setIntroPhase("exploring");
    }, 1800);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [templeReady, setIntroPhase]);

  const handleEnter = () => {
    unlockAudio();
    const currentMuted = useUIStore.getState().muted;
    audioManager.unlockAndSync(currentMuted);
    setIntroPhase("exploring");
    onEnter();
  };

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="chapter-viewport pointer-events-none relative z-10 flex flex-col items-center justify-center px-4 py-12 text-center safe-top"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="cinema-scrim-radial pointer-events-auto mx-auto my-auto max-w-2xl px-6 py-10 text-[#FFF8E9]">
        <div className="mx-auto flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-[#E6C98A]/70" aria-hidden="true" />
          <p className="cinema-text-shadow text-xs font-semibold uppercase tracking-[0.34em] text-[#E6C98A]">
            The Wedding of · Guruvayur, Kerala
          </p>
          <span className="h-px w-10 bg-[#E6C98A]/70" aria-hidden="true" />
        </div>

        <h1 className="font-display cinema-title-shadow mt-3 text-6xl font-semibold tracking-tight text-[#FFF8E9] sm:text-8xl">
          {weddingConfig.couple.bride.display}{" "}
          <span className="font-normal italic text-[#E6C98A]">&amp;</span>{" "}
          {weddingConfig.couple.groom.display}
        </h1>

        <div className="cinema-text-shadow mt-2 flex flex-wrap items-center justify-center gap-4 text-base text-[#E6C98A]">
          <MalayalamLabel ml={weddingConfig.couple.bride.ml} />
          <span aria-hidden="true" className="text-xs text-[#C49A45]">
            ✦
          </span>
          <MalayalamLabel ml={weddingConfig.couple.groom.ml} />
        </div>

        <p className="cinema-text-shadow mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#FFF8E9] sm:text-base">
          {weddingConfig.couple.welcomeLine}
        </p>

        <div className="mt-5 inline-flex items-center justify-center rounded-full border border-[#E6C98A]/70 bg-[#1B070C]/70 px-5 py-1.5 text-xs font-semibold tracking-[0.14em] text-[#FFF8E9] backdrop-blur-sm sm:text-sm">
          <span>{dateDisplay}</span>
        </div>

        <div className="mt-6 flex flex-col items-center gap-2.5">
          <Button
            onClick={handleEnter}
            variant="primary"
            className="px-9 py-3 text-base shadow-lg"
          >
            Enter Invitation
          </Button>
          <p className="cinema-text-shadow text-xs font-medium tracking-wider text-[#E6C98A]">
            Scroll gently or use the chapter menu below
          </p>
        </div>
      </div>
    </section>
  );
}
