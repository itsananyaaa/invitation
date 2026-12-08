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
      className="pointer-events-none relative z-10 flex flex-col justify-end px-4 pb-20 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto max-w-xl rounded-2xl border border-[#C49A45]/75 bg-[#310E17]/82 px-5 py-4 text-center text-[#FFF8E9] shadow-xl backdrop-blur-md">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E6C98A]">
          Kizhakkenada — East Nada Approach
        </p>
        <h2 className="font-display mt-1 text-2xl font-semibold text-[#FFF8E9] sm:text-3xl">
          {weddingConfig.venue.name}
        </h2>
        <div className="mt-0.5 text-xs text-[#E6C98A]">
          <MalayalamLabel ml={weddingConfig.venue.ml} />
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#FFF8E9]/95 sm:text-sm">
          {weddingConfig.couple.templeInvitationLine}
        </p>
        <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-widest text-[#E6C98A]">
          Scroll to enter the threshold ↓
        </p>
      </div>
    </section>
  );
}
