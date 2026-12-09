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
  const rail = useUIStore((s) => s.railProgress);
  const reducedMotion = useUIStore((s) => s.reducedMotion);
  const unlockAudio = useUIStore((s) => s.unlockAudio);
  const setIntroPhase = useUIStore((s) => s.setIntroPhase);
  const templeReady = useUIStore((s) => s.templeReady);

  const startISO = unwrap(weddingConfig.schedule.muhurtham.startISO);
  const dateDisplay = startISO ? formatISTDate(startISO) : "Date to be announced";

  // Gradual fade as soon as the guest scrolls down away from the Opening title card
  const scrollNorm = Math.max(0, Math.min(1, rail / 0.5));
  const coupleOpacity = reducedMotion ? (rail < 0.45 ? 1 : 0) : 1 - scrollNorm;
  const coupleDriftPx = reducedMotion ? 0 : scrollNorm * 28;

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
      className="chapter-viewport pointer-events-none relative z-10 flex flex-col items-center justify-center overflow-x-clip px-2 py-12 text-center safe-top sm:px-4"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="relative mx-auto my-auto flex w-full max-w-6xl items-end justify-center">
        {/* Bride leaning gently against the left edge of the burgundy title card */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-20 hidden select-none items-end justify-end md:flex md:w-44 md:-mr-6 lg:w-64 lg:-mr-7 xl:w-72"
          style={{
            opacity: coupleOpacity,
            transform: `translate3d(-${coupleDriftPx}px, 0, 0) scale(${0.96 + 0.04 * coupleOpacity})`,
            transition: reducedMotion ? "opacity 120ms linear" : "opacity 90ms linear",
            visibility: coupleOpacity <= 0.01 ? "hidden" : "visible",
          }}
        >
          <img
            src="/images/couple/bride.png"
            alt=""
            className="max-h-[70dvh] w-full origin-bottom rotate-[2.2deg] object-contain drop-shadow-[0_18px_28px_rgba(12,3,6,0.82)]"
          />
        </div>

        {/* Center Reddish-Burgundy Frosted Title Card */}
        <div className="pointer-events-auto relative z-10 my-auto max-w-md rounded-3xl border border-[#C49A45]/70 bg-[#310E17]/78 px-6 py-7 text-[#FFF8E9] shadow-2xl backdrop-blur-md sm:px-10 sm:py-9 lg:max-w-xl">
          <div className="mx-auto flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#E6C98A]/75 sm:w-12" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-[#E6C98A]">
              The Wedding of
            </p>
            <span className="h-px w-8 bg-[#E6C98A]/75 sm:w-12" aria-hidden="true" />
          </div>

          <h1 className="font-display mt-3 text-5xl font-semibold tracking-tight text-[#FFF8E9] sm:text-7xl">
            {weddingConfig.couple.bride.display}{" "}
            <span className="font-normal italic text-[#E6C98A]">&amp;</span>{" "}
            {weddingConfig.couple.groom.display}
          </h1>

          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 text-base text-[#E6C98A]">
            <MalayalamLabel ml={weddingConfig.couple.bride.ml} />
            <MalayalamLabel ml={weddingConfig.couple.groom.ml} />
          </div>

          <p className="font-display mt-2 text-2xl italic text-[#E6C98A] sm:text-3xl">at</p>
          <p className="font-display text-2xl font-medium tracking-wide text-[#FFF8E9] sm:text-4xl">
            Guruvayur, Kerala
          </p>

          <p className="mx-auto mt-3.5 max-w-md text-sm leading-relaxed text-[#FFF8E9]/95 sm:text-base">
            {weddingConfig.couple.welcomeLine}
          </p>

          <div className="mt-4 inline-flex items-center justify-center rounded-full border border-[#C49A45]/80 bg-[#1B070C]/80 px-5 py-1.5 text-xs font-semibold tracking-[0.14em] text-[#FFF8E9] sm:text-sm">
            <span>{dateDisplay}</span>
          </div>

          <div className="mt-5 flex flex-col items-center gap-2">
            <Button onClick={handleEnter} variant="primary" className="px-9 py-3 text-base shadow-lg">
              Enter Invitation
            </Button>
            <p className="text-xs font-medium tracking-wider text-[#E6C98A]">
              Scroll gently or use the chapter menu below
            </p>
          </div>
        </div>

        {/* Groom leaning gently against the right edge of the burgundy title card */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-20 hidden select-none items-end justify-start md:flex md:w-44 md:-ml-6 lg:w-64 lg:-ml-7 xl:w-72"
          style={{
            opacity: coupleOpacity,
            transform: `translate3d(${coupleDriftPx}px, 0, 0) scale(${0.96 + 0.04 * coupleOpacity})`,
            transition: reducedMotion ? "opacity 120ms linear" : "opacity 90ms linear",
            visibility: coupleOpacity <= 0.01 ? "hidden" : "visible",
          }}
        >
          <img
            src="/images/couple/groom.png"
            alt=""
            className="max-h-[72dvh] w-full origin-bottom -rotate-[2.2deg] object-contain drop-shadow-[0_18px_28px_rgba(12,3,6,0.82)]"
          />
        </div>
      </div>
    </section>
  );
}
