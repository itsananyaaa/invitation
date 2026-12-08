"use client";

import React from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { MalayalamLabel } from "@/components/ui/MalayalamLabel";

export function ArrivalChapter() {
  const chapter = CHAPTERS[1]!;

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="cinema-scrim-bottom pointer-events-auto w-full px-4 pb-24 pt-20 text-center text-[#FFF8E9]">
        <div className="mx-auto max-w-2xl">
          <p className="cinema-text-shadow text-xs font-semibold uppercase tracking-[0.28em] text-[#E6C98A]">
            Kizhakkenada — East Nada Approach
          </p>
          <h2 className="font-display cinema-title-shadow mt-1.5 text-3xl font-semibold text-[#FFF8E9] sm:text-5xl">
            {weddingConfig.venue.name}
          </h2>
          <div className="cinema-text-shadow mt-1 text-xs text-[#E6C98A]">
            <MalayalamLabel ml={weddingConfig.venue.ml} />
          </div>
          <p className="cinema-text-shadow mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#FFF8E9] sm:text-sm">
            {weddingConfig.couple.templeInvitationLine}
          </p>
          <p className="cinema-text-shadow mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E6C98A]">
            Scroll to enter the threshold ↓
          </p>
        </div>
      </div>
    </section>
  );
}
