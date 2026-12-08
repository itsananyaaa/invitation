"use client";

import React from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { Button } from "@/components/ui/Button";
import { useUIStore } from "@/stores/uiStore";

export function HeritageHallChapter() {
  const chapter = CHAPTERS[3]!;
  const advanceHallScroll = useUIStore((s) => s.advanceHallScroll);

  const brideFather = unwrap(weddingConfig.families.bride.father);
  const brideMother = unwrap(weddingConfig.families.bride.mother);
  const groomFather = unwrap(weddingConfig.families.groom.father);
  const groomMother = unwrap(weddingConfig.families.groom.mother);

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="cinema-scrim-bottom pointer-events-auto w-full px-4 pb-24 pt-20 text-[#FFF8E9]">
        <div className="mx-auto max-w-3xl text-center">
          <p className="cinema-text-shadow text-xs font-semibold uppercase tracking-[0.26em] text-[#E6C98A]">
            Chapter 04 · Nalukettu &amp; Nadumuttam
          </p>
          <h2 className="font-display cinema-title-shadow mt-1.5 text-3xl font-semibold text-[#FFF8E9] sm:text-5xl">
            Together with their families
          </h2>
          <p className="cinema-text-shadow mt-1.5 text-sm text-[#FFF8E9]/95">
            {weddingConfig.families.bride.eldersLine ??
              "With the blessings of elders and loved ones"}
          </p>

          {/* Open Kasavu zari-ruled columns floating cleanly without enclosing cards */}
          <div className="mt-6 grid gap-6 border-y border-[#C49A45]/55 py-5 sm:grid-cols-2 sm:divide-x sm:divide-[#C49A45]/45">
            <div className="px-4">
              <p className="cinema-text-shadow text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E6C98A]">
                ✦ Bride&apos;s Family ✦
              </p>
              <p className="cinema-title-shadow font-display mt-2 text-2xl font-medium text-[#FFF8E9]">
                Daughter of {brideFather}
              </p>
              <p className="cinema-title-shadow font-display mt-0.5 text-2xl font-medium text-[#FFF8E9]">
                &amp; {brideMother}
              </p>
            </div>

            <div className="px-4">
              <p className="cinema-text-shadow text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E6C98A]">
                ✦ Groom&apos;s Family ✦
              </p>
              <p className="cinema-title-shadow font-display mt-2 text-2xl font-medium text-[#FFF8E9]">
                Son of {groomFather}
              </p>
              <p className="cinema-title-shadow font-display mt-0.5 text-2xl font-medium text-[#FFF8E9]">
                &amp; {groomMother}
              </p>
            </div>
          </div>

          <div className="mt-5 flex justify-center">
            <Button
              variant="secondary"
              onClick={() => advanceHallScroll(0.35)}
              className="text-xs"
            >
              Unfurl scrolls further
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
