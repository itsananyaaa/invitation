"use client";

import React, { useMemo, useState } from "react";
import assetsManifest from "../../assets.json";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { Button } from "@/components/ui/Button";
import { MalayalamLabel } from "@/components/ui/MalayalamLabel";
import { useUIStore } from "@/stores/uiStore";

interface FinaleProps {
  onReturnBeginning: () => void;
}

export function FinaleChapter({ onReturnBeginning }: FinaleProps) {
  const chapter = CHAPTERS[11]!;
  const waveStarted = useUIStore((s) => s.finaleWaveStarted);
  const allLit = useUIStore((s) => s.finaleAllLit);
  const triggerWave = useUIStore((s) => s.triggerFinaleWave);
  const resetAll = useUIStore((s) => s.resetAllInteractions);

  const [creditsOpen, setCreditsOpen] = useState(false);

  // Deduplicate grouped credits nicely while listing every single asset from assets.json
  const creditItems = useMemo(() => assetsManifest.assets, []);

  const handleReturn = () => {
    resetAll();
    onReturnBeginning();
  };

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end px-4 pb-28 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl border border-[#C49A45]/90 bg-[#310E17]/94 p-6 text-center text-[#FFF8E9] shadow-2xl backdrop-blur-md sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#E6C98A]">
          Chapter 12 · Vilakkumadam &amp; Courtyard Lamps
        </p>
        <h2 className="font-display mt-2 text-3xl font-semibold text-[#FFF8E9] sm:text-5xl">
          With love and gratitude, {weddingConfig.couple.bride.display} &amp;{" "}
          {weddingConfig.couple.groom.display}
        </h2>
        <div className="mt-2 flex items-center justify-center gap-3 text-base text-[#E6C98A]">
          <MalayalamLabel ml={weddingConfig.couple.bride.ml} />
          <MalayalamLabel ml={weddingConfig.couple.groom.ml} />
        </div>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#D9C5A0] sm:text-base">
          {weddingConfig.couple.closingLine}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {!waveStarted && (
            <Button onClick={triggerWave} variant="primary">
              Light the first lamp ✦
            </Button>
          )}
          {waveStarted && (
            <span className="rounded-full border border-[#C49A45] bg-[#651C27] px-4 py-2 text-xs font-semibold text-[#FFF8E9]">
              {allLit ? "All lamps lit across the courtyard ✦" : "Lighting courtyard lamps..."}
            </span>
          )}
          <Button onClick={handleReturn} variant="secondary">
            Return to the beginning ↑
          </Button>
        </div>

        {/* Visual Credits generated directly from assets.json */}
        <div className="mt-7 border-t border-[#C49A45]/40 pt-4 text-left">
          <button
            type="button"
            onClick={() => setCreditsOpen((v) => !v)}
            aria-expanded={creditsOpen}
            className="flex min-h-[44px] w-full items-center justify-between text-xs font-semibold uppercase tracking-widest text-[#E6C98A]"
          >
            <span>Visual Credits &amp; Disclaimers ({creditItems.length} verified assets)</span>
            <span>{creditsOpen ? "−" : "+"}</span>
          </button>

          {creditsOpen && (
            <div className="mt-3 space-y-2 text-xs text-[#D9C5A0]">
              <p className="rounded border border-[#C49A45]/40 bg-[#651C27]/30 p-2.5 text-[#FFF8E9]">
                <strong>Illustrative Spaces Note:</strong> All temple exteriors are
                stylised architectural interpretations; no sanctum interior or deity
                imagery is depicted. Wedding halls, mandapams, and courtyards are
                generic celebratory spaces (&ldquo;Illustrative&rdquo;). Celebration card
                artworks and 16 of 20 Sadya sprites are AI-generated placeholders
                (see <code>docs/ASSET-PROMPTS.md</code>).
              </p>
              <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {creditItems.map((asset) => (
                  <li
                    key={asset.id}
                    className="rounded border border-[#C49A45]/25 bg-[#1E080E]/70 px-3 py-1.5"
                  >
                    <span className="font-semibold text-[#FFF8E9]">{asset.name}</span> ·{" "}
                    <span>{asset.attribution}</span> ·{" "}
                    <span className="text-[#E6C98A]">{asset.licence}</span>
                    {asset.modified && " (adapted)"}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
