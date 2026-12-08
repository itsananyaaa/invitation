"use client";

import React, { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { FocusTrap } from "@/components/a11y/FocusTrap";
import { Button } from "@/components/ui/Button";
import { InlineDemoChip, PlaceholderChip } from "@/components/ui/DemoBadge";
import { useUIStore } from "@/stores/uiStore";

export function OurStoryChapter() {
  const chapter = CHAPTERS[4]!;
  const moments = weddingConfig.story;
  const pushModal = useUIStore((s) => s.pushModal);
  const popModal = useUIStore((s) => s.popModal);

  const [galleryIdx, setGalleryIdx] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const openGallery = (idx: number, trigger: HTMLButtonElement | null) => {
    triggerRef.current = trigger;
    setGalleryIdx(idx);
    pushModal();
  };

  const closeGallery = () => {
    setGalleryIdx(null);
    popModal();
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  const stepGallery = (dir: -1 | 1) => {
    if (galleryIdx === null || moments.length === 0) return;
    setGalleryIdx((galleryIdx + dir + moments.length) % moments.length);
  };

  useEffect(() => {
    if (galleryIdx === null) return;
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") stepGallery(-1);
      if (e.key === "ArrowRight") stepGallery(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end px-4 pb-24 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto w-full max-w-5xl rounded-2xl border border-[#C49A45]/80 bg-[#FFF8E9]/94 p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#651C27]">
              Chapter 05 · Courtyard Timeline
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#310E17] sm:text-4xl">
              Our Story
            </h2>
          </div>
          {moments.some((m) => m.isSample) && (
            <InlineDemoChip label="Sample Story (Replace)" />
          )}
        </div>

        {moments.length === 0 ? (
          <p className="mt-6 rounded-xl border border-[#D9C5A0] bg-[#FFF8E9] p-6 text-center text-sm text-[#493022]">
            Our story, coming soon.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-flow-col md:auto-cols-[minmax(250px,1fr)] md:overflow-x-auto md:pb-2 snap-x">
            {moments.map((moment, idx) => {
              const photo = moment.photos[0]!;
              return (
                <article
                  key={moment.id}
                  className="kasavu-border flex snap-start flex-col justify-between rounded-xl bg-[#FFF8E9] p-4 shadow-sm"
                >
                  <div>
                    <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-[#C49A45] bg-[#D9C5A0]/35 p-3 text-center">
                      {photo.src ? (
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <>
                          <span
                            aria-hidden="true"
                            className="font-display text-2xl text-[#651C27]"
                          >
                            ✦
                          </span>
                          <span className="mt-1 text-xs font-semibold text-[#310E17]">
                            {photo.caption ?? "Your photo here"}
                          </span>
                          <span className="sr-only">{photo.alt}</span>
                          <PlaceholderChip show={photo.isPlaceholder} label="Placeholder photo" />
                        </>
                      )}
                    </div>

                    <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-[#651C27]">
                      {unwrap(moment.dateLabel)}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-semibold text-[#310E17]">
                      {unwrap(moment.title)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#493022]">
                      {unwrap(moment.copy)}
                    </p>
                  </div>

                  <div className="mt-4">
                    <Button
                      variant="secondary"
                      className="w-full text-xs"
                      onClick={(e) => openGallery(idx, e.currentTarget)}
                    >
                      View gallery frame {idx + 1}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {galleryIdx !== null && moments[galleryIdx] && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#310E17]/80 p-4 backdrop-blur-sm">
          <FocusTrap active={true} onEscape={closeGallery}>
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="story-gallery-title"
              className="kasavu-border w-full max-w-lg rounded-2xl bg-[#FFF8E9] p-6 shadow-2xl"
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                if (dx > 45) stepGallery(-1);
                if (dx < -45) stepGallery(1);
                touchStartX.current = null;
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#651C27]">
                    {unwrap(moments[galleryIdx]!.dateLabel)} ({galleryIdx + 1}/{moments.length})
                  </p>
                  <h3
                    id="story-gallery-title"
                    className="font-display text-2xl font-semibold text-[#310E17]"
                  >
                    {unwrap(moments[galleryIdx]!.title)}
                  </h3>
                </div>
                <Button
                  ref={closeBtnRef}
                  variant="ghost"
                  onClick={closeGallery}
                  aria-label="Close gallery"
                >
                  ✕
                </Button>
              </div>

              <div className="mt-4 flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl border border-[#C49A45] bg-[#D9C5A0]/35 p-4 text-center">
                {moments[galleryIdx]!.photos[0]!.src ? (
                  <img
                    src={moments[galleryIdx]!.photos[0]!.src!}
                    alt={moments[galleryIdx]!.photos[0]!.alt}
                    className="h-full w-full rounded-lg object-cover"
                  />
                ) : (
                  <>
                    <span className="font-display text-3xl text-[#651C27]">✦</span>
                    <p className="mt-2 text-sm font-semibold text-[#310E17]">
                      {moments[galleryIdx]!.photos[0]!.caption ?? "Your photo here"}
                    </p>
                    <p className="mt-1 text-xs text-[#493022]">
                      {moments[galleryIdx]!.photos[0]!.alt}
                    </p>
                  </>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#493022]">
                {unwrap(moments[galleryIdx]!.copy)}
              </p>

              <div className="mt-5 flex items-center justify-between gap-3">
                <Button variant="secondary" onClick={() => stepGallery(-1)}>
                  ← Previous
                </Button>
                <Button variant="primary" onClick={() => stepGallery(1)}>
                  Next →
                </Button>
              </div>
            </div>
          </FocusTrap>
        </div>
      )}
    </section>
  );
}
