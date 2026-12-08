"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { buildGoogleCalendarUrl, buildICSContent } from "@/lib/calendar";
import { formatISTDate, formatISTTimeRange, getCountdownParts } from "@/lib/time";
import { Button } from "@/components/ui/Button";
import { useUIStore } from "@/stores/uiStore";

export function MuhurthamChapter() {
  const chapter = CHAPTERS[5]!;
  const rail = useUIStore((s) => s.railProgress);
  const litWicks = useUIStore((s) => s.muhurthamLitWicks);
  const lightWick = useUIStore((s) => s.lightMuhurthamWick);
  const toggleWick = useUIStore((s) => s.toggleMuhurthamWick);
  const resetWicks = useUIStore((s) => s.resetMuhurthamWicks);
  const announce = useUIStore((s) => s.announce);
  const manualResetRef = useRef(false);

  const startISO = unwrap(weddingConfig.schedule.muhurtham.startISO);
  const endISO = unwrap(weddingConfig.schedule.muhurtham.endISO);

  const medallions = useMemo(
    () => [
      {
        label: "Date",
        value: startISO ? formatISTDate(startISO) : "Date to be announced",
      },
      {
        label: "Muhurtham Time",
        value: startISO ? formatISTTimeRange(startISO, endISO) : "Time to be announced",
      },
      { label: "Bride", value: weddingConfig.couple.bride.display },
      { label: "Groom", value: weddingConfig.couple.groom.display },
      { label: "Venue", value: weddingConfig.venue.name },
    ],
    [startISO, endISO]
  );

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("preview=1")) {
      [0, 1, 2, 3, 4].forEach((i) => lightWick(i));
      return;
    }
    if (manualResetRef.current) return;
    const p = rail - 5.0;
    if (p >= 0.15) {
      const targetCount = Math.min(5, Math.floor((p - 0.1) * 7));
      for (let i = 0; i < targetCount; i++) {
        lightWick(i);
      }
    }
  }, [rail, lightWick]);

  const [countdown, setCountdown] = useState(() =>
    startISO ? getCountdownParts(startISO) : null
  );

  useEffect(() => {
    if (!startISO) return;
    setCountdown(getCountdownParts(startISO));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(startISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [startISO]);

  const allLit = litWicks.length >= 5;

  const handleLightNextOrReset = () => {
    if (allLit) {
      manualResetRef.current = true;
      resetWicks();
      return;
    }
    const nextIdx = [0, 1, 2, 3, 4].find((i) => !litWicks.includes(i));
    if (nextIdx === undefined) return;
    lightWick(nextIdx);
    const revealed = medallions[nextIdx];
    if (revealed) {
      announce(`Wick ${nextIdx + 1} lit: ${revealed.label} — ${revealed.value}`);
    }
  };

  const calendarEvent =
    startISO && endISO
      ? {
          uid: "smrithi-ved-muhurtham@guruvayur-invitation",
          title: `${weddingConfig.couple.bride.display} & ${weddingConfig.couple.groom.display} — Muhurtham`,
          startISO,
          endISO,
          location: `${weddingConfig.venue.name}, ${weddingConfig.venue.addressLines.join(", ")}`,
          description: weddingConfig.couple.templeInvitationLine,
          isDemo: false,
        }
      : null;

  const handleDownloadICS = () => {
    if (!calendarEvent) return;
    const content = buildICSContent(calendarEvent);
    const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "smrithi-ved-muhurtham.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="cinema-scrim-bottom pointer-events-auto w-full px-4 pb-28 pt-16 text-[#FFF8E9]">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="cinema-text-shadow text-xs font-semibold uppercase tracking-[0.26em] text-[#E6C98A]">
                Chapter 06 · Morning Ceremony
              </p>
              <h2 className="font-display cinema-title-shadow mt-1 text-3xl font-semibold text-[#FFF8E9] sm:text-5xl">
                The Muhurtham
              </h2>
            </div>

            <Button
              data-testid="muhurtham-wick-btn"
              onClick={handleLightNextOrReset}
              aria-pressed={allLit}
              variant="primary"
            >
              {allLit ? "All 5 Wicks Lit · Reset" : `Light next wick (${litWicks.length}/5)`}
            </Button>
          </div>

          <p className="cinema-text-shadow mt-2 max-w-2xl text-xs leading-relaxed text-[#FFF8E9] sm:text-sm">
            Light each wick of the sacred nilavilakku to reveal the muhurtham details. In many
            Kerala weddings, the thali is tied at an auspicious morning hour before the lit
            lamp.
          </p>

          {/* Five open hairline medallions with zero solid opaque box */}
          <ol className="mt-4 grid gap-2.5 sm:grid-cols-5">
            {medallions.map((m, idx) => {
              const revealed = litWicks.includes(idx);
              return (
                <li key={m.label}>
                  <button
                    type="button"
                    onClick={() => {
                      manualResetRef.current = true;
                      toggleWick(idx);
                    }}
                    aria-pressed={revealed}
                    className={`h-full w-full rounded-full border px-3 py-2.5 text-center backdrop-blur-sm transition ${
                      revealed
                        ? "border-[#E6C98A] bg-[#2B0C14]/75 text-[#FFF8E9]"
                        : "border-[#C49A45]/45 bg-[#1B070C]/55 text-[#D9C5A0] hover:border-[#E6C98A]"
                    }`}
                  >
                    <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#E6C98A]">
                      {m.label}
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold text-[#FFF8E9]">
                      {revealed ? m.value : "Tap to light wick"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Symbolic vignettes + countdown */}
          {allLit && (
            <div className="mt-4 flex flex-col items-center justify-between gap-4 border-t border-[#C49A45]/45 pt-4 sm:flex-row">
              {!startISO ? (
                <p className="cinema-text-shadow text-sm font-medium text-[#E6C98A]">
                  Countdown begins once the date is confirmed.
                </p>
              ) : (
                <div
                  role="timer"
                  aria-live="off"
                  className="flex items-center gap-3 text-center"
                >
                  {[
                    { k: "Days", v: countdown?.days ?? 0 },
                    { k: "Hrs", v: countdown?.hours ?? 0 },
                    { k: "Min", v: countdown?.minutes ?? 0 },
                    { k: "Sec", v: countdown?.seconds ?? 0 },
                  ].map((unit) => (
                    <div
                      key={unit.k}
                      className="min-w-[52px] border-b border-[#E6C98A]/70 px-2 py-1"
                    >
                      <span className="font-display cinema-title-shadow block text-2xl font-bold text-[#FFF8E9]">
                        {String(unit.v).padStart(2, "0")}
                      </span>
                      <span className="block text-[10px] uppercase tracking-wider text-[#E6C98A]">
                        {unit.k}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {calendarEvent && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={buildGoogleCalendarUrl(calendarEvent)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-full border border-[#C49A45] bg-[#651C27] px-4 py-2 text-xs font-semibold text-[#FFF8E9] hover:bg-[#4e141e]"
                  >
                    Add to Google Calendar
                  </a>
                  <Button variant="secondary" onClick={handleDownloadICS} className="text-xs">
                    Download .ics
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
