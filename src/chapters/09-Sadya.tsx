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
    // Ignore rapid repeated taps during placement transition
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
      className="pointer-events-none relative z-10 flex flex-col justify-end px-4 pb-28 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      {/* Interactive tap surface over banana leaf */}
      <button
        type="button"
        onClick={handleServe}
        disabled={isComplete}
        className="pointer-events-auto mx-auto mb-3 h-44 w-full max-w-2xl cursor-pointer rounded-2xl border border-dashed border-[#C49A45]/45 bg-transparent text-xs font-semibold text-[#FFF8E9] hover:bg-[#310E17]/15 disabled:cursor-default"
      >
        <span className="rounded-full bg-[#310E17]/90 px-4 py-2">
          {isComplete
            ? "All Sadya courses served"
            : `Tap banana leaf to serve dish ${servedCount + 1} of ${total}`}
        </span>
      </button>

      <div className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl border border-[#C49A45]/85 bg-[#FFF8E9]/95 p-4 shadow-xl backdrop-blur-md sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#651C27]">
              Chapter 09 · Kalyana Sadya
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#310E17]">
              The Kerala Sadya
            </h2>
          </div>
          <span
            data-testid="sadya-progress"
            className="rounded-full border border-[#C49A45] bg-[#310E17] px-3 py-1 text-xs font-semibold text-[#FFF8E9]"
          >
            {servedCount} / {total}
          </span>
        </div>

        <p className="mt-2 text-xs text-[#493022]">
          Served from top-left to bottom-right; leaf orientation (narrow tip toward the
          diner&apos;s left) and pouring conventions are customary and vary by family.
        </p>

        {/* Live Status Panel */}
        <div
          role="status"
          aria-live="polite"
          className="mt-4 min-h-[84px] rounded-xl border border-[#C49A45]/70 bg-[#D9C5A0]/25 p-3.5"
        >
          {currentDish ? (
            <>
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="font-display text-xl font-semibold text-[#310E17]">
                  {currentDish.en}
                </h3>
                <MalayalamLabel ml={currentDish.ml} className="text-sm text-[#493022]" />
              </div>
              <p className="mt-1 text-sm text-[#493022]">{currentDish.description}</p>
            </>
          ) : (
            <p className="text-sm text-[#493022]">
              The fresh plantain leaf is laid and ready. Select{" "}
              <strong>Serve next</strong> to begin with crisp upperi.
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

        <div className="mt-4 flex flex-wrap items-center gap-3">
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
