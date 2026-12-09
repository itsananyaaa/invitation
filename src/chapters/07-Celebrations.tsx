"use client";

import React, { useState } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { formatISTDate, formatISTTimeRange } from "@/lib/time";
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
      className="pointer-events-none relative z-10 flex flex-col justify-end"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="cinema-scrim-bottom pointer-events-auto w-full px-4 pb-24 pt-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-[#FFF8E9]">
            <div>
              <p className="cinema-text-shadow text-xs font-semibold uppercase tracking-[0.26em] text-[#E6C98A]">
                Chapter 07 · Gatherings &amp; Attire
              </p>
              <h2 className="font-display cinema-title-shadow mt-1 text-3xl font-semibold text-[#FFF8E9] sm:text-5xl">
                The Wedding Celebrations
              </h2>
            </div>
            <p className="cinema-text-shadow text-xs text-[#E6C98A]">
              Tap any card to explore rituals, venue, and attire
            </p>
          </div>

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
                    className="relative block h-[430px] w-full rounded-xl text-left focus-visible:outline-none"
                  >
                    <div
                      className={`preserve-3d relative h-full w-full ${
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
                        <div className="relative h-40 shrink-0 w-full overflow-hidden bg-[#D9C5A0]">
                          <img
                            src={ev.image}
                            alt={`${ev.title.en} celebration artwork`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between overflow-hidden p-4">
                          <div>
                            <h3 className="font-display text-xl font-semibold leading-tight text-[#310E17]">
                              {ev.title.en}
                            </h3>
                            <div className="mt-0.5 text-xs text-[#493022]">
                              <MalayalamLabel ml={ev.title.ml} />
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#493022]">
                              {ev.meaning}
                            </p>
                          </div>
                          <div className="border-t border-[#D9C5A0] pt-2.5 text-xs font-medium text-[#310E17]">
                            <p>{dateText}</p>
                            {timeText && <p className="text-[#651C27]">{timeText}</p>}
                            <span className="mt-1.5 inline-block text-[10px] font-semibold uppercase tracking-wider text-[#651C27]">
                              Tap for rituals &amp; attire ↻
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Back Face: Cultural Rituals, Venue & Attire strictly inside bounds */}
                      <div
                        aria-hidden={!isFlipped}
                        className={`backface-hidden absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-xl border border-[#C49A45] bg-[#2B0C14] p-4 text-[#FFF8E9] shadow-md ${
                          reducedMotion ? "" : "rotate-y-180"
                        } ${!isFlipped ? "invisible" : ""}`}
                      >
                        <div className="space-y-2">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E6C98A]">
                              Traditions &amp; Venue
                            </p>
                            <h3 className="font-display mt-0.5 text-xl font-semibold leading-tight text-[#FFF8E9]">
                              {ev.title.en}
                            </h3>
                          </div>

                          <p className="text-[11px] leading-snug text-[#FFF8E9]/90">
                            <strong className="text-[#E6C98A]">Venue:</strong> {venueName}
                          </p>
                          <p className="text-[11px] leading-snug text-[#FFF8E9]/90">
                            <strong className="text-[#E6C98A]">Attire:</strong> {ev.dressCode}
                          </p>

                          {ev.highlights && ev.highlights.length > 0 && (
                            <div className="border-t border-[#C49A45]/35 pt-2">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6C98A]">
                                Sacred Highlights
                              </p>
                              <ul className="mt-1 space-y-1">
                                {ev.highlights.map((item) => (
                                  <li
                                    key={item}
                                    className="flex items-start gap-1.5 text-[11px] leading-snug text-[#FFF8E9]/90"
                                  >
                                    <span className="mt-0.5 text-[9px] text-[#E6C98A]" aria-hidden="true">
                                      ✦
                                    </span>
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {ev.capacityNote && weddingConfig.venue.templeCapacityNote.show && (
                            <p className="rounded border border-[#C49A45]/45 bg-[#651C27]/45 p-1.5 text-[10px] leading-snug text-[#FFF8E9]">
                              {ev.capacityNote}
                            </p>
                          )}
                        </div>

                        <div className="mt-2 shrink-0 border-t border-[#C49A45]/35 pt-2">
                          <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#E6C98A]">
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
      </div>
    </section>
  );
}
