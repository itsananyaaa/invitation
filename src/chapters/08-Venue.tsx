"use client";

import React, { useEffect, useRef } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { Button } from "@/components/ui/Button";
import { useUIStore } from "@/stores/uiStore";

const ROTATION_STEP = Math.PI / 6; // 30 degrees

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

  // Allow Left/Right arrow keys anywhere on Venue chapter when no modal or input is active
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
      className="pointer-events-none relative z-10 flex flex-col justify-end px-4 pb-24 pt-16 lg:items-start lg:pl-12"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      {/* Full-canvas interactive drag zone for the 3D brass diorama */}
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
        className="pointer-events-auto mb-2 flex h-44 w-full max-w-md cursor-grab select-none items-center justify-center rounded-2xl border border-dashed border-[#C49A45]/75 bg-[#310E17]/30 p-3 backdrop-blur-[2px] active:cursor-grabbing lg:max-w-lg"
      >
        <span className="rounded-full border border-[#C49A45]/60 bg-[#310E17]/88 px-3.5 py-1.5 text-xs font-medium text-[#FFF8E9] shadow">
          Drag diorama horizontally or use ← / → arrow keys ({deg}°)
        </span>
      </div>

      <div
        role="toolbar"
        aria-label="Rotate temple diorama"
        className="pointer-events-auto mb-4 flex w-full max-w-md items-center justify-center gap-2 rounded-full border border-[#C49A45] bg-[#310E17]/92 px-3 py-1.5 text-xs text-[#FFF8E9] lg:mb-5 lg:max-w-lg"
      >
        <Button
          variant="dark"
          onClick={() => handleStep(-1)}
          aria-label="Rotate diorama left"
          className="min-h-[44px] min-w-[44px] px-3 py-1 text-xs"
        >
          ↺ Left
        </Button>
        <span className="px-2 text-xs text-[#E6C98A]">Rotate 30° · {deg}°</span>
        <Button
          variant="dark"
          onClick={() => handleStep(1)}
          aria-label="Rotate diorama right"
          className="min-h-[44px] min-w-[44px] px-3 py-1 text-xs"
        >
          Right ↻
        </Button>
      </div>

      <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-[#C49A45]/85 bg-[#FFF8E9]/95 p-6 shadow-xl backdrop-blur-md">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#651C27]">
          Chapter 08 · Temple &amp; Celebration Venues
        </p>
        <h2 className="font-display mt-1 text-3xl font-semibold text-[#310E17]">
          {weddingConfig.venue.name}
        </h2>
        <address className="mt-2 not-italic text-sm leading-relaxed text-[#493022]">
          {weddingConfig.venue.addressLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>

        {weddingConfig.venue.templeCapacityNote.show && (
          <p className="mt-3 rounded-lg border border-[#C49A45] bg-[#D9C5A0]/30 p-2.5 text-xs text-[#310E17]">
            {weddingConfig.venue.templeCapacityNote.text}
          </p>
        )}

        {/* Primary Venue Links & Honest Contact Handling */}
        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href={weddingConfig.venue.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-md border border-[#C49A45] bg-[#651C27] px-4 py-2 text-xs font-semibold text-[#FFF8E9] hover:bg-[#4e141e]"
          >
            Open in Google Maps
          </a>

          <a
            href={`tel:${phoneTel}`}
            className="inline-flex min-h-[44px] items-center rounded-md border border-[#C49A45] bg-[#FFF8E9] px-4 py-2 text-xs font-semibold text-[#310E17] hover:bg-[#D9C5A0]/40"
          >
            Call {phoneDisplay}
          </a>

          {weddingConfig.contact.whatsapp.verified && weddingConfig.contact.whatsapp.number ? (
            <a
              href={`https://wa.me/${weddingConfig.contact.whatsapp.number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-md border border-[#344B35] bg-[#344B35] px-4 py-2 text-xs font-semibold text-[#FFF8E9]"
            >
              WhatsApp Family
            </a>
          ) : (
            <Button
              disabled
              variant="secondary"
              title="Direct family contact via phone or RSVP note"
              className="text-xs"
            >
              {weddingConfig.contact.whatsapp.label}
            </Button>
          )}
        </div>

        {/* Separate Celebration & Sadya Venue */}
        <div className="mt-5 rounded-xl border border-[#C49A45]/70 bg-[#D9C5A0]/25 p-3.5">
          <h3 className="font-display text-lg font-semibold text-[#310E17]">
            Sadya &amp; Reception Venue
          </h3>
          <p className="mt-1 text-sm font-medium text-[#310E17]">{celebrationName}</p>
          <p className="mt-0.5 text-xs text-[#493022]">
            {weddingConfig.venue.celebrationVenue.addressLines.join(", ")}
          </p>
        </div>

        {/* Expandable Travel Notes */}
        <div className="mt-4 space-y-2">
          {weddingConfig.venue.travelNotes.map((note) => (
            <details
              key={note.id}
              className="rounded-lg border border-[#D9C5A0] bg-[#FFF8E9] px-3 py-2 text-xs text-[#493022]"
            >
              <summary className="cursor-pointer font-semibold text-[#310E17]">
                {note.title}
                {!note.verified && (
                  <span className="ml-2 text-[10px] font-normal uppercase tracking-wider text-[#651C27]">
                    (Verify before travel)
                  </span>
                )}
              </summary>
              <p className="mt-1.5 leading-relaxed">{note.body}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
