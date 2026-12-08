"use client";

import React, { useEffect, useRef } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { Button } from "@/components/ui/Button";
import { useUIStore } from "@/stores/uiStore";

const ROTATION_STEP = Math.PI / 6;

export function VenueChapter() {
  const chapter = CHAPTERS[7]!;
  const activeChapterIndex = useUIStore((s) => s.activeChapterIndex);
  const venueRotationRad = useUIStore((s) => s.venueRotationRad);
  const rotateVenue = useUIStore((s) => s.rotateVenue);
  const announce = useUIStore((s) => s.announce);
  const dragRef = useRef<{ id: number; lastX: number } | null>(null);

  const phoneDisplay = unwrap(weddingConfig.contact.phone.display);
  const phoneTel = unwrap(weddingConfig.contact.phone.tel);
  const celebrationName = unwrap(weddingConfig.venue.celebrationVenue.name);

  const handleStep = (dir: -1 | 1) => {
    rotateVenue(dir * ROTATION_STEP);
    announce(`Rotated temple diorama ${dir > 0 ? "right" : "left"}`);
  };

  useEffect(() => {
    if (activeChapterIndex !== 7) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (useUIStore.getState().modalOpenCount > 0) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        rotateVenue(-ROTATION_STEP);
        announce("Rotated temple diorama left");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        rotateVenue(ROTATION_STEP);
        announce("Rotated temple diorama right");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeChapterIndex, rotateVenue, announce]);

  const deg = Math.round((((venueRotationRad * 180) / Math.PI) % 360 + 360) % 360);

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-between"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      {/* Top toolbar + interactive drag zone over the brass diorama (sibling non-nested controls) */}
      <div className="mx-auto mt-20 flex w-full max-w-4xl flex-col items-center gap-2 px-4">
        <div
          role="toolbar"
          aria-label="Rotate temple diorama"
          className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#C49A45]/65 bg-[#1B070C]/80 px-3 py-1 text-xs text-[#FFF8E9] backdrop-blur-sm"
        >
          <Button
            variant="dark"
            onClick={() => handleStep(-1)}
            aria-label="Rotate diorama left"
            className="min-h-[38px] px-2.5 py-1 text-xs"
          >
            ↺ Left
          </Button>
          <span className="px-2 text-xs text-[#E6C98A]">
            Drag diorama horizontally or use ← / → · {deg}°
          </span>
          <Button
            variant="dark"
            onClick={() => handleStep(1)}
            aria-label="Rotate diorama right"
            className="min-h-[38px] px-2.5 py-1 text-xs"
          >
            Right ↻
          </Button>
        </div>

        <div
          role="img"
          tabIndex={0}
          aria-label="Rotatable brass tabletop diorama of Guruvayur temple exterior. Drag horizontally or press Left and Right arrow keys to rotate."
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              e.stopPropagation();
              handleStep(-1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              e.stopPropagation();
              handleStep(1);
            }
          }}
          onPointerDown={(e) => {
            dragRef.current = { id: e.pointerId, lastX: e.clientX };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragRef.current || dragRef.current.id !== e.pointerId) return;
            const dx = e.clientX - dragRef.current.lastX;
            dragRef.current.lastX = e.clientX;
            rotateVenue(dx * 0.015);
          }}
          onPointerUp={(e) => {
            if (dragRef.current?.id === e.pointerId) {
              dragRef.current = null;
            }
          }}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
          style={{ touchAction: "pan-y" }}
          className="pointer-events-auto h-36 w-full cursor-grab select-none active:cursor-grabbing"
        />
      </div>

      {/* Bottom card-free editorial typography over dark scrim */}
      <div className="cinema-scrim-bottom pointer-events-auto w-full px-4 pb-24 pt-20 text-[#FFF8E9]">
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2 md:items-end">
          <div>
            <p className="cinema-text-shadow text-xs font-semibold uppercase tracking-[0.26em] text-[#E6C98A]">
              Chapter 08 · Temple &amp; Celebration Venues
            </p>
            <h2 className="font-display cinema-title-shadow mt-1 text-3xl font-semibold text-[#FFF8E9] sm:text-4xl">
              {weddingConfig.venue.name}
            </h2>
            <address className="cinema-text-shadow mt-1.5 not-italic text-xs leading-relaxed text-[#FFF8E9]/90 sm:text-sm">
              {weddingConfig.venue.addressLines.join(" · ")}
            </address>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={weddingConfig.venue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center rounded-full border border-[#C49A45] bg-[#651C27] px-4 py-2 text-xs font-semibold text-[#FFF8E9] hover:bg-[#4e141e]"
              >
                Open in Google Maps
              </a>

              <a
                href={`tel:${phoneTel}`}
                className="inline-flex min-h-[42px] items-center rounded-full border border-[#C49A45]/75 bg-[#1B070C]/75 px-4 py-2 text-xs font-semibold text-[#FFF8E9] hover:border-[#E6C98A]"
              >
                Call {phoneDisplay}
              </a>

              {weddingConfig.contact.whatsapp.verified &&
              weddingConfig.contact.whatsapp.number ? (
                <a
                  href={`https://wa.me/${weddingConfig.contact.whatsapp.number}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center rounded-full border border-[#344B35] bg-[#344B35] px-4 py-2 text-xs font-semibold text-[#FFF8E9]"
                >
                  WhatsApp Family
                </a>
              ) : (
                <Button
                  disabled
                  variant="dark"
                  title="Direct family contact via phone or RSVP note"
                  className="min-h-[42px] px-4 py-2 text-xs opacity-75"
                >
                  {weddingConfig.contact.whatsapp.label}
                </Button>
              )}
            </div>
          </div>

          <div className="border-t border-[#C49A45]/45 pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <h3 className="cinema-title-shadow font-display text-xl font-semibold text-[#E6C98A]">
              Sadya &amp; Reception Venue
            </h3>
            <p className="cinema-text-shadow mt-1 text-sm font-medium text-[#FFF8E9]">
              {celebrationName}
            </p>
            <p className="cinema-text-shadow mt-0.5 text-xs text-[#D9C5A0]">
              {weddingConfig.venue.celebrationVenue.addressLines.join(", ")}
            </p>

            <div className="mt-3 space-y-1.5">
              {weddingConfig.venue.travelNotes.map((note) => (
                <details
                  key={note.id}
                  className="border-b border-[#C49A45]/30 pb-1.5 text-xs text-[#FFF8E9]/90"
                >
                  <summary className="cinema-text-shadow cursor-pointer font-semibold text-[#E6C98A]">
                    {note.title}
                  </summary>
                  <p className="cinema-text-shadow mt-1 leading-relaxed text-[#FFF8E9]/90">
                    {note.body}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
