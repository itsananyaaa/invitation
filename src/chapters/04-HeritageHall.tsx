"use client";

import React from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { Button } from "@/components/ui/Button";
import { InlineDemoChip, PlaceholderChip } from "@/components/ui/DemoBadge";
import { useUIStore } from "@/stores/uiStore";

export function HeritageHallChapter() {
  const chapter = CHAPTERS[3]!;
  const rail = useUIStore((s) => s.railProgress);
  const hallScrollProgress = useUIStore((s) => s.hallScrollProgress);
  const advanceHallScroll = useUIStore((s) => s.advanceHallScroll);

  const scrollDriven = Math.max(0, Math.min(1, rail - 3.0));
  const unfurl = Math.max(scrollDriven, hallScrollProgress);

  const brideFather = unwrap(weddingConfig.families.bride.father);
  const brideMother = unwrap(weddingConfig.families.bride.mother);
  const groomFather = unwrap(weddingConfig.families.groom.father);
  const groomMother = unwrap(weddingConfig.families.groom.mother);

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end px-4 pb-24 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto w-full max-w-3xl rounded-2xl border border-[#C49A45]/80 bg-[#FFF8E9]/94 p-6 shadow-xl backdrop-blur-md">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#651C27]">
            Chapter 04 · Nalukettu &amp; Nadumuttam
          </p>
          <h2 className="font-display mt-1.5 text-3xl font-semibold text-[#310E17] sm:text-4xl">
            Together with their families
          </h2>
          <p className="mt-1 text-sm text-[#493022]">
            {weddingConfig.families.bride.eldersLine ??
              "With the blessings of elders and loved ones"}
          </p>
        </div>

        {/* Two Kasavu Family Scrolls (always readable in HTML order regardless of animation) */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <article className="kasavu-border rounded-xl bg-[#FFF8E9] p-4 shadow-sm">
            <div className="kasavu-band mb-3 rounded" aria-hidden="true" />
            <h3 className="font-display text-xl font-semibold text-[#310E17]">
              Bride&apos;s Family
              <PlaceholderChip show={weddingConfig.families.bride.isPlaceholder} />
            </h3>
            <p className="mt-2 text-sm font-medium text-[#493022]">
              Daughter of {brideFather} <InlineDemoChip />
            </p>
            <p className="mt-1 text-sm font-medium text-[#493022]">
              &amp; {brideMother} <InlineDemoChip />
            </p>
            <div className="kasavu-band mt-3 rounded" aria-hidden="true" />
          </article>

          <article className="kasavu-border rounded-xl bg-[#FFF8E9] p-4 shadow-sm">
            <div className="kasavu-band mb-3 rounded" aria-hidden="true" />
            <h3 className="font-display text-xl font-semibold text-[#310E17]">
              Groom&apos;s Family
              <PlaceholderChip show={weddingConfig.families.groom.isPlaceholder} />
            </h3>
            <p className="mt-2 text-sm font-medium text-[#493022]">
              Son of {groomFather} <InlineDemoChip />
            </p>
            <p className="mt-1 text-sm font-medium text-[#493022]">
              &amp; {groomMother} <InlineDemoChip />
            </p>
            <div className="kasavu-band mt-3 rounded" aria-hidden="true" />
          </article>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#493022]">
          <span>
            Scroll reveal: {Math.round(unfurl * 100)}% (illustrative nalukettu courtyard)
          </span>
          <Button
            variant="secondary"
            onClick={() => advanceHallScroll(0.35)}
            className="text-xs"
          >
            Unfurl scrolls further
          </Button>
        </div>
      </div>
    </section>
  );
}
