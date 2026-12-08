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
      <div className="pointer-events-auto mx-auto mt-12 max-w-3xl rounded-3xl bg-[#FFF8E9]/68 px-6 py-7 shadow-lg backdrop-blur-sm sm:mt-8 sm:px-10 sm:py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#651C27]">
          The Wedding of · Guruvayur, Kerala
        </p>

        <h1 className="font-display mt-2 text-5xl font-semibold tracking-tight text-[#310E17] sm:text-7xl">
          {weddingConfig.couple.bride.display}{" "}
          <span className="font-normal italic text-[#651C27]">&amp;</span>{" "}
          {weddingConfig.couple.groom.display}
        </h1>

        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 text-base text-[#310E17]">
          <MalayalamLabel ml={weddingConfig.couple.bride.ml} />
          <MalayalamLabel ml={weddingConfig.couple.groom.ml} />
        </div>

        <p className="mx-auto mt-3 max-w-lg text-sm font-medium leading-relaxed text-[#310E17] sm:text-base">
          {weddingConfig.couple.welcomeLine}
        </p>

        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#C49A45] bg-[#FFF8E9]/90 px-4 py-1 text-xs font-semibold tracking-wide text-[#310E17] sm:text-sm">
          <span>{dateDisplay}</span>
          <InlineDemoChip label="DEMO DATE" />
        </div>

        <div className="mt-5 flex flex-col items-center gap-2">
          <Button onClick={handleEnter} variant="primary" className="px-8 py-3 text-base shadow-md">
            Enter Invitation
          </Button>
          <p className="text-xs font-medium text-[#310E17]">
            Scroll gently or use the chapter menu below
          </p>
        </div>
      </div>

      <div aria-hidden="true" className="h-20" />
    </section>
  );
}
