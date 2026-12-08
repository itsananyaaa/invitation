"use client";

import React, { useMemo, useRef } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { Button } from "@/components/ui/Button";
import { MalayalamLabel } from "@/components/ui/MalayalamLabel";
import { useUIStore } from "@/stores/uiStore";

export function SadyaChapter() {
  const chapter = CHAPTERS[8]!;
  const servedCount = useUIStore((s) => s.sadyaServedCount);
  const serveNext = useUIStore((s) => s.serveNextSadyaDish);
  const resetSadya = useUIStore((s) => s.resetSadya);
  const announce = useUIStore((s) => s.announce);

  const enabledDishes = useMemo(
    () => weddingConfig.sadya.filter((d) => d.enabled),
    []
  );
  const total = enabledDishes.length;
  const lastTapRef = useRef(0);

  const currentDish = servedCount > 0 ? enabledDishes[servedCount - 1] : null;
  const isComplete = servedCount >= total;

  const handleServe = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 80 || isComplete) return;
    lastTapRef.current = now;

    const nextDish = enabledDishes[servedCount];
    serveNext(total);
    if (nextDish) {
      announce(
        `Served ${servedCount + 1} of ${total}: ${nextDish.en}. ${nextDish.description}`
      );
    }
  };

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-between px-4 pb-20 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      {/* Top heading pill leaving the entire banana leaf completely clear */}
      <div className="pointer-events-auto mx-auto flex flex-wrap items-center justify-center gap-3 rounded-full border border-[#C49A45]/75 bg-[#310E17]/82 px-5 py-2 text-[#FFF8E9] shadow-md backdrop-blur-md">
        <h2 className="font-display text-xl font-semibold sm:text-2xl">
          The Kerala Sadya
        </h2>
        <span
          data-testid="sadya-progress"
          className="rounded-full border border-[#C49A45] bg-[#651C27] px-2.5 py-0.5 text-xs font-semibold text-[#FFF8E9]"
        >
          {servedCount} / {total}
        </span>
      </div>

      {/* Unobstructed transparent tap surface over the center banana leaf */}
      <button
        type="button"
        onClick={handleServe}
        disabled={isComplete}
        className="pointer-events-auto mx-auto my-2 flex-1 w-full max-w-4xl cursor-pointer bg-transparent focus-visible:outline-none disabled:cursor-default"
      >
        <span className="sr-only">
          {isComplete
            ? "All Sadya courses served"
            : `Tap banana leaf to serve dish ${servedCount + 1} of ${total}`}
        </span>
      </button>

      {/* Compact floating bottom bar so the entire banana leaf & all 19 dishes stay visible */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-2xl flex-col gap-3 rounded-2xl border border-[#C49A45]/85 bg-[#310E17]/90 px-4 py-3 text-[#FFF8E9] shadow-xl backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
        <div role="status" aria-live="polite" className="min-w-0 flex-1">
          {currentDish ? (
            <>
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="font-display text-xl font-semibold text-[#E6C98A]">
                  {currentDish.en}
                </h3>
                <MalayalamLabel ml={currentDish.ml} className="text-xs text-[#FFF8E9]" />
              </div>
              <p className="text-xs leading-snug text-[#FFF8E9]/95">
                {currentDish.description}
              </p>
            </>
          ) : (
            <p className="text-xs leading-snug text-[#FFF8E9]/95">
              Tap the banana leaf or press <strong>Serve next</strong> to lay each course
              from top-left to bottom-right (customary, varies by family).
            </p>
          )}
        </div>

        {/* Screen-reader ordered list of placed dishes */}
        <ol className="sr-only" aria-label="Dishes currently served on the banana leaf">
          {enabledDishes.slice(0, servedCount).map((d) => (
            <li key={d.id}>
              {d.en}: {d.description}
            </li>
          ))}
        </ol>

        <div className="flex shrink-0 items-center gap-2">
          <Button onClick={handleServe} disabled={isComplete} variant="primary">
            {isComplete ? "Feast Complete ✓" : "Serve next"}
          </Button>
          {servedCount > 0 && (
            <Button onClick={resetSadya} variant="secondary">
              Reset Feast
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
