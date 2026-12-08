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
      className="relative z-10 flex flex-col justify-end px-4 pb-24 pt-16 pointer-events-none"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto max-w-xl rounded-2xl border border-[#C49A45]/75 bg-[#FFF8E9]/92 px-6 py-6 text-center shadow-xl backdrop-blur-md">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#651C27]">
          Kizhakkenada — East Approach
        </p>
        <h2 className="font-display mt-2 text-3xl font-semibold text-[#310E17] sm:text-4xl">
          {weddingConfig.venue.name}
        </h2>
        <div className="mt-1 text-sm text-[#493022]">
          <MalayalamLabel ml={weddingConfig.venue.ml} />
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#493022] sm:text-base">
          {weddingConfig.couple.templeInvitationLine}
        </p>
        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-[#651C27]">
          Keep scrolling to cross the threshold ↓
        </p>
      </div>
    </section>
  );
}
