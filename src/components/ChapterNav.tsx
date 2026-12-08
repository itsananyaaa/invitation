"use client";

import React, { useState } from "react";
import { CHAPTERS } from "@/config/chapters";
import { useUIStore } from "@/stores/uiStore";

interface ChapterNavProps {
  onSelectChapter: (index: number) => void;
}

export function ChapterNav({ onSelectChapter }: ChapterNavProps) {
  const activeIndex = useUIStore((s) => s.activeChapterIndex);
  const [open, setOpen] = useState(false);

  return (
    <nav
      aria-label="Wedding invitation chapters"
      className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#C49A45]/80 bg-[#310E17]/90 px-3 py-1.5 text-[#FFF8E9] shadow-xl backdrop-blur-md safe-bottom"
    >
      <button
        type="button"
        onClick={() => onSelectChapter(Math.max(0, activeIndex - 1))}
        disabled={activeIndex === 0}
        aria-label="Previous chapter"
        className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-[#FFF8E9] transition hover:bg-[#651C27] disabled:opacity-40"
      >
        ←
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="chapter-menu-list"
          className="flex min-h-[44px] items-center gap-2 rounded-full px-3 text-xs font-semibold uppercase tracking-wider text-[#FFF8E9] hover:bg-[#651C27]"
        >
          <span className="text-[#E6C98A]">
            {String(activeIndex + 1).padStart(2, "0")}/12
          </span>
          <span className="max-w-[130px] truncate sm:max-w-[200px]">
            {CHAPTERS[activeIndex]?.navLabel}
          </span>
        </button>

        {open && (
          <ol
            id="chapter-menu-list"
            className="absolute bottom-14 left-1/2 max-h-[65vh] w-64 -translate-x-1/2 overflow-y-auto rounded-xl border border-[#C49A45] bg-[#310E17] p-2 shadow-2xl"
          >
            {CHAPTERS.map((chapter) => {
              const isActive = chapter.index === activeIndex;
              return (
                <li key={chapter.id}>
                  <a
                    href={`#${chapter.slug}`}
                    aria-current={isActive ? "step" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      setOpen(false);
                      onSelectChapter(chapter.index);
                    }}
                    className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                      isActive
                        ? "bg-[#651C27] font-semibold text-[#FFF8E9]"
                        : "text-[#FFF8E9]/85 hover:bg-[#651C27]/50"
                    }`}
                  >
                    <span className="w-5 text-xs text-[#E6C98A]">
                      {String(chapter.index + 1).padStart(2, "0")}
                    </span>
                    <span>{chapter.title}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <button
        type="button"
        onClick={() => onSelectChapter(Math.min(CHAPTERS.length - 1, activeIndex + 1))}
        disabled={activeIndex === CHAPTERS.length - 1}
        aria-label="Next chapter"
        className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-[#FFF8E9] transition hover:bg-[#651C27] disabled:opacity-40"
      >
        →
      </button>
    </nav>
  );
}
