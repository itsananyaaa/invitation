"use client";

import React, { useEffect } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { audioManager } from "@/engine/audio";
import { formatISTDate } from "@/lib/time";
import { Button } from "@/components/ui/Button";
import { InlineDemoChip } from "@/components/ui/DemoBadge";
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
      className="chapter-viewport pointer-events-none relative z-10 flex flex-col items-center justify-between px-4 py-14 text-center safe-top"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto mt-10 max-w-2xl rounded-3xl border border-[#C49A45]/60 bg-[#310E17]/74 px-6 py-6 text-[#FFF8E9] shadow-2xl backdrop-blur-md sm:mt-8 sm:px-10 sm:py-7">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#E6C98A]">
          The Wedding of · Guruvayur, Kerala
        </p>

        <h1 className="font-display mt-2 text-5xl font-semibold tracking-tight text-[#FFF8E9] sm:text-7xl">
          {weddingConfig.couple.bride.display}{" "}
          <span className="font-normal italic text-[#E6C98A]">&amp;</span>{" "}
          {weddingConfig.couple.groom.display}
        </h1>

        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 text-base text-[#E6C98A]">
          <MalayalamLabel ml={weddingConfig.couple.bride.ml} />
          <MalayalamLabel ml={weddingConfig.couple.groom.ml} />
        </div>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#FFF8E9]/95 sm:text-base">
          {weddingConfig.couple.welcomeLine}
        </p>

        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#C49A45]/80 bg-[#1F080E]/80 px-4 py-1 text-xs font-semibold tracking-wide text-[#FFF8E9] sm:text-sm">
          <span>{dateDisplay}</span>
          <InlineDemoChip label="DEMO DATE" />
        </div>

        <div className="mt-5 flex flex-col items-center gap-2">
          <Button onClick={handleEnter} variant="primary" className="px-8 py-3 text-base shadow-md">
            Enter Invitation
          </Button>
          <p className="text-xs font-medium text-[#E6C98A]">
            Scroll gently or use the chapter menu below
          </p>
        </div>
      </div>

      <div aria-hidden="true" className="h-20" />
    </section>
  );
}
