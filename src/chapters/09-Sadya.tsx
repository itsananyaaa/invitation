"use client";

import React from "react";
import { CHAPTERS } from "@/config/chapters";
import { MalayalamLabel } from "@/components/ui/MalayalamLabel";

export function SadyaChapter() {
  const chapter = CHAPTERS[8]!;

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-between"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      {/* Top airy title leaving 100% of the banana leaf & pouring payasam unobstructed */}
      <div className="mx-auto pt-20 text-center text-[#FFF8E9]">
        <p className="cinema-text-shadow text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E6C98A]">
          Chapter 09 · Traditional Feast
        </p>
        <h2 className="font-display cinema-title-shadow mt-1 text-3xl font-semibold text-[#FFF8E9] sm:text-5xl">
          The Kalyana Sadya
        </h2>
        <div className="cinema-text-shadow mt-0.5 text-xs text-[#E6C98A]">
          <MalayalamLabel ml={{ text: "കല്യാണ സദ്യ", verified: false }} />
        </div>
      </div>

      {/* Lyrical editorial closing verse in aesthetic Cormorant Garamond serif */}
      <div className="cinema-scrim-bottom w-full px-4 pb-24 pt-16 text-center">
        <p className="font-display cinema-title-shadow mx-auto max-w-2xl text-lg italic leading-relaxed tracking-wide text-[#FFF8E9] sm:text-2xl">
          From crisp upperi at the corner to golden payasam poured last — every flavour
          laid upon the tender banana leaf as an offering of love, abundance, and
          togetherness.
        </p>
      </div>
    </section>
  );
}
