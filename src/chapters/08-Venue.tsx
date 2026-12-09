"use client";

import React from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { Button } from "@/components/ui/Button";

export function VenueChapter() {
  const chapter = CHAPTERS[7]!;
  const phoneDisplay = unwrap(weddingConfig.contact.phone.display);
  const phoneTel = unwrap(weddingConfig.contact.phone.tel);
  const celebrationName = unwrap(weddingConfig.venue.celebrationVenue.name);

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      {/* Bottom card-free editorial typography leaving the brass diorama video clear above */}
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
