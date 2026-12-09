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
      className="chapter-viewport pointer-events-none relative z-10 flex flex-col items-center justify-center overflow-x-clip px-4 py-12 text-center safe-top"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      {/* Center Title Card strictly aligned at horizontal center (50vw) */}
      <div className="relative mx-auto my-auto flex w-full max-w-md items-center justify-center lg:max-w-xl">
        {/* Bride leaning symmetrically against the left edge of the frosted card (extra offset compensates saree clearance) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-full z-20 hidden select-none md:block md:w-48 md:-mr-14 lg:w-64 lg:-mr-20 xl:w-72 xl:-mr-24"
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
            className="max-h-[70dvh] w-full origin-bottom rotate-[2deg] object-contain drop-shadow-[0_18px_28px_rgba(12,3,6,0.75)]"
          />
        </div>

        {/* Translucent Burgundy Frosted Title Card */}
        <div className="pointer-events-auto relative z-10 w-full rounded-3xl border border-[#E6C98A]/55 bg-[#310E17]/42 px-6 py-7 text-[#FFF8E9] shadow-[0_24px_60px_rgba(12,3,6,0.55)] backdrop-blur-md sm:px-10 sm:py-9">
          <div className="mx-auto flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#E6C98A]/75 sm:w-12" aria-hidden="true" />
            <p className="cinema-text-shadow text-xs font-semibold uppercase tracking-[0.34em] text-[#E6C98A]">
              The Wedding of
            </p>
            <span className="h-px w-8 bg-[#E6C98A]/75 sm:w-12" aria-hidden="true" />
          </div>

          <h1 className="font-display cinema-title-shadow mt-3 text-5xl font-semibold tracking-tight text-[#FFF8E9] sm:text-7xl">
            {weddingConfig.couple.bride.display}{" "}
            <span className="font-normal italic text-[#E6C98A]">&amp;</span>{" "}
            {weddingConfig.couple.groom.display}
          </h1>

          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 text-base text-[#E6C98A]">
            <MalayalamLabel ml={weddingConfig.couple.bride.ml} />
            <MalayalamLabel ml={weddingConfig.couple.groom.ml} />
          </div>

          <p className="font-display cinema-text-shadow mt-2 text-2xl italic text-[#E6C98A] sm:text-3xl">at</p>
          <p className="font-display cinema-title-shadow text-2xl font-medium tracking-wide text-[#FFF8E9] sm:text-4xl">
            Guruvayur, Kerala
          </p>

          <p className="cinema-text-shadow mx-auto mt-3.5 max-w-md text-sm leading-relaxed text-[#FFF8E9] sm:text-base">
            {weddingConfig.couple.welcomeLine}
          </p>

          <div className="mt-4 inline-flex items-center justify-center rounded-full border border-[#E6C98A]/65 bg-[#1B070C]/60 px-5 py-1.5 text-xs font-semibold tracking-[0.14em] text-[#FFF8E9] sm:text-sm">
            <span>{dateDisplay}</span>
          </div>

          <div className="mt-5 flex flex-col items-center gap-2">
            <Button
              onClick={handleEnter}
              variant="primary"
              className="border-[#E6C98A]/80 bg-[#4A1723]/85 px-9 py-3 text-base shadow-lg hover:bg-[#5E1F2E]"
            >
              Enter Invitation
            </Button>
            <p className="cinema-text-shadow text-xs font-medium tracking-wider text-[#E6C98A]">
              Scroll gently or use the chapter menu below
            </p>
          </div>
        </div>

        {/* Groom leaning symmetrically against the right edge of the frosted card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-full z-20 hidden select-none md:block md:w-48 md:-ml-8 lg:w-64 lg:-ml-11 xl:w-72 xl:-ml-12"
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
            className="max-h-[72dvh] w-full origin-bottom -rotate-[2deg] object-contain drop-shadow-[0_18px_28px_rgba(12,3,6,0.75)]"
          />
        </div>
      </div>
    </section>
  );
}
