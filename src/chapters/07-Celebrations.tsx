"use client";

import React, { useState } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { formatISTDate, formatISTTimeRange } from "@/lib/time";
import { InlineDemoChip } from "@/components/ui/DemoBadge";
import { MalayalamLabel } from "@/components/ui/MalayalamLabel";
import { useUIStore } from "@/stores/uiStore";

export function CelebrationsChapter() {
  const chapter = CHAPTERS[6]!;
  const reducedMotion = useUIStore((s) => s.reducedMotion);
  const setActiveEventTint = useUIStore((s) => s.setActiveEventTint);

  const visibleEvents = weddingConfig.events.filter((ev) => {
    if (!ev.visible) return false;
    if (ev.id === "nischayam" && !weddingConfig.features.nischayam) return false;
    return true;
  });

  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const [tiltMap, setTiltMap] = useState<Record<string, { rx: number; ry: number }>>({});

  const toggleCard = (id: string, tintHex: string) => {
    setActiveEventTint(tintHex);
    setFlippedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end px-4 pb-24 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto w-full max-w-6xl rounded-2xl border border-[#C49A45]/80 bg-[#FFF8E9]/94 p-5 shadow-xl backdrop-blur-md sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#651C27]">
              Chapter 07 · Gatherings &amp; Attire
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#310E17] sm:text-4xl">
              The Wedding Celebrations
            </h2>
          </div>
          <p className="text-xs text-[#493022]">
            Activate any card to view venue, dress code, and swatches
          </p>
        </div>

        {/* Horizontal snap rail on narrow screens, 5-column or 3-column grid on wide screens */}
        <div className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0">
          {visibleEvents.map((ev) => {
            const isFlipped = !!flippedMap[ev.id];
            const tilt = tiltMap[ev.id] ?? { rx: 0, ry: 0 };
            const startISO = unwrap(ev.startISO);
            const endISO = unwrap(ev.endISO);
            const dateText = startISO ? formatISTDate(startISO) : "To be announced";
            const timeText = startISO ? formatISTTimeRange(startISO, endISO) : "";
            const venueName =
              ev.venueRef === "temple"
                ? weddingConfig.venue.name
                : unwrap(weddingConfig.venue.celebrationVenue.name);

            return (
              <div
                key={ev.id}
                className="perspective-1200 w-[280px] shrink-0 snap-center sm:w-[300px] lg:w-auto"
                onMouseMove={(e) => {
                  if (reducedMotion || window.innerWidth < 1024) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const nx = (e.clientX - rect.left) / rect.width - 0.5;
                  const ny = (e.clientY - rect.top) / rect.height - 0.5;
                  setTiltMap((prev) => ({
                    ...prev,
                    [ev.id]: { rx: -ny * 6, ry: nx * 6 },
                  }));
                  setActiveEventTint(ev.tintHex);
                }}
                onMouseLeave={() => {
                  setTiltMap((prev) => ({ ...prev, [ev.id]: { rx: 0, ry: 0 } }));
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleCard(ev.id, ev.tintHex)}
                  onFocus={() => setActiveEventTint(ev.tintHex)}
                  aria-pressed={isFlipped}
                  className="relative block min-h-[380px] w-full rounded-xl text-left focus-visible:outline-none"
                >
                  <div
                    className={`preserve-3d relative h-[380px] w-full ${
                      reducedMotion ? "" : "transition-transform duration-500"
                    }`}
                    style={{
                      transform: isFlipped
                        ? "rotateY(180deg)"
                        : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    }}
                  >
                    {/* Front Face */}
                    <div
                      aria-hidden={isFlipped}
                      className={`backface-hidden absolute inset-0 flex flex-col overflow-hidden rounded-xl border border-[#C49A45] bg-[#FFF8E9] shadow-md ${
                        isFlipped ? "invisible" : ""
                      }`}
                    >
                      <div className="relative h-40 w-full overflow-hidden bg-[#D9C5A0]">
                        <img
                          src={ev.image}
                          alt={`${ev.title.en} illustrative artwork`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <h3 className="font-display text-xl font-semibold text-[#310E17]">
                            {ev.title.en}
                          </h3>
                          <div className="text-xs text-[#493022]">
                            <MalayalamLabel ml={ev.title.ml} />
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#493022]">
                            {ev.meaning}
                          </p>
                        </div>
                        <div className="border-t border-[#D9C5A0] pt-2.5 text-xs font-medium text-[#310E17]">
                          <p>
                            {dateText}
                            <InlineDemoChip />
                          </p>
                          {timeText && <p className="text-[#651C27]">{timeText}</p>}
                          <span className="mt-1 inline-block text-[11px] font-semibold uppercase tracking-wider text-[#651C27]">
                            Tap for details ↻
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Back Face */}
                    <div
                      aria-hidden={!isFlipped}
                      className={`backface-hidden absolute inset-0 flex flex-col justify-between rounded-xl border border-[#C49A45] bg-[#310E17] p-4 text-[#FFF8E9] shadow-md ${
                        reducedMotion ? "" : "rotate-y-180"
                      } ${!isFlipped ? "invisible" : ""}`}
                    >
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-[#E6C98A]">
                          Venue &amp; Attire
                        </p>
                        <h3 className="font-display mt-1 text-xl font-semibold text-[#FFF8E9]">
                          {ev.title.en}
                        </h3>
                        <p className="mt-2 text-xs text-[#FFF8E9]/90">
                          <strong className="text-[#E6C98A]">Venue:</strong> {venueName}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-[#FFF8E9]/90">
                          <strong className="text-[#E6C98A]">Dress code:</strong>{" "}
                          {ev.dressCode}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-[#D9C5A0]">
                          {ev.description}
                        </p>
                        {ev.capacityNote && weddingConfig.venue.templeCapacityNote.show && (
                          <p className="mt-2 rounded border border-[#C49A45]/50 bg-[#651C27]/40 p-2 text-[11px] text-[#FFF8E9]">
                            {ev.capacityNote}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="mb-1.5 text-[10px] uppercase tracking-wider text-[#E6C98A]">
                          Palette Swatches
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {ev.swatches.map((sw) => (
                            <span
                              key={sw.name}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#C49A45]/60 bg-[#FFF8E9]/10 px-2 py-0.5 text-[10px]"
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-white/40"
                                style={{ backgroundColor: sw.hex }}
                                aria-hidden="true"
                              />
                              {sw.name}
                            </span>
                          ))}
                        </div>
                        <span className="mt-2 inline-block text-[11px] font-semibold uppercase tracking-wider text-[#E6C98A]">
                          Tap to flip back ↻
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
