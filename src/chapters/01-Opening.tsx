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

  // Readiness timeout guarantees scroll never stays locked even if 3D assets stall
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
      className="chapter-viewport relative z-10 flex flex-col items-center justify-between px-4 py-16 text-center safe-top"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto mt-14 max-w-2xl rounded-2xl border border-[#C49A45]/75 bg-[#FFF8E9]/92 px-6 py-7 shadow-xl backdrop-blur-md sm:mt-10 sm:px-10 sm:py-10">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#651C27]">
          Guruvayur, Kerala
        </p>

        <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-[#310E17] sm:text-6xl">
          {weddingConfig.couple.bride.display}{" "}
          <span className="font-normal text-[#651C27]">&amp;</span>{" "}
          {weddingConfig.couple.groom.display}
        </h1>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-base text-[#493022]">
          <MalayalamLabel ml={weddingConfig.couple.bride.ml} />
          <MalayalamLabel ml={weddingConfig.couple.groom.ml} />
        </div>

        <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-[#493022] sm:text-base">
          {weddingConfig.couple.welcomeLine}
        </p>

        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#C49A45] bg-[#FFF8E9] px-4 py-1.5 text-sm font-medium text-[#310E17]">
          <span>{dateDisplay}</span>
          <InlineDemoChip label="Demo Date" />
        </div>

        <div className="mt-7 flex flex-col items-center gap-3">
          <Button onClick={handleEnter} variant="primary" className="px-8 py-3 text-base">
            Enter Invitation
          </Button>
          <p className="text-xs text-[#493022]/85">
            Scroll gently or use the chapter menu below
          </p>
        </div>
      </div>

      <div aria-hidden="true" className="h-24" />
    </section>
  );
}
