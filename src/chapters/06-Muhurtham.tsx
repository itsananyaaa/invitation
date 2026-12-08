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

  // Scroll fallback & ?preview=1 dev preview mode (never overrides manual reset)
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
      className="pointer-events-none relative z-10 flex flex-col justify-end px-4 pb-24 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="pointer-events-auto mx-auto mb-4 w-full max-w-3xl rounded-2xl border border-[#C49A45]/85 bg-[#FFF8E9]/88 p-4 shadow-xl backdrop-blur-md sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#651C27]">
              Chapter 06 · Morning Ceremony
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#310E17] sm:text-4xl">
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

        <p className="mt-2 text-sm text-[#493022]">
          Light each wick of the sacred nilavilakku to reveal the muhurtham details. In many
          Kerala weddings, the thali is tied at an auspicious morning hour before the lit
          lamp.
        </p>

        {/* Five Interactive Medallions revealed individually or sequentially */}
        <ol className="mt-5 grid gap-2.5 sm:grid-cols-5">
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
                  className={`h-full w-full rounded-xl border p-3 text-center transition ${
                    revealed
                      ? "border-[#C49A45] bg-[#FFF8E9] shadow-sm"
                      : "border-[#C49A45]/60 bg-[#EFE4D0] hover:bg-[#FFF8E9]/70"
                  }`}
                >
                  <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#651C27]">
                    {m.label}
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-[#310E17]">
                    {revealed ? m.value : "Tap to light wick"}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Symbolic vignettes (no faces, no temple interior) */}
        {allLit && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 rounded-xl border border-[#C49A45]/60 bg-[#D9C5A0]/20 px-4 py-3 text-xs text-[#493022]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true">
                <path
                  d="M2 2 C6 12, 16 12, 20 2"
                  fill="none"
                  stroke="#C49A45"
                  strokeWidth="2"
                />
              </svg>
              Garland exchange
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="7" r="4.5" fill="none" stroke="#C49A45" strokeWidth="1.8" />
                <path d="M8 11.5 L10 15 L6 15 Z" fill="#C49A45" />
              </svg>
              Sacred thali pendant
            </span>
            {weddingConfig.features.pudavakodaVignette && (
              <span className="inline-flex items-center gap-1.5 font-medium">
                ✦ Pudavakoda (optional cloth presentation in many communities)
              </span>
            )}
            {weddingConfig.features.madhuramKodukkal && (
              <span className="inline-flex items-center gap-1.5 font-medium">
                ✦ Madhuram Kodukkal
              </span>
            )}
          </div>
        )}

        {/* Countdown & Calendar Actions */}
        {allLit && (
          <div className="mt-5 border-t border-[#D9C5A0] pt-4">
            {!startISO ? (
              <p className="text-center text-sm font-medium text-[#493022]">
                Countdown begins once the date is confirmed.
              </p>
            ) : (
              <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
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
                      className="min-w-[52px] rounded-lg border border-[#C49A45] bg-[#FFF8E9] px-2 py-1.5"
                    >
                      <span className="font-display block text-xl font-bold text-[#310E17]">
                        {String(unit.v).padStart(2, "0")}
                      </span>
                      <span className="block text-[10px] uppercase tracking-wider text-[#493022]">
                        {unit.k}
                      </span>
                    </div>
                  ))}
                </div>

                {calendarEvent && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={buildGoogleCalendarUrl(calendarEvent)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-md border border-[#C49A45] bg-[#651C27] px-4 py-2 text-xs font-semibold text-[#FFF8E9] hover:bg-[#4e141e]"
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
        )}
      </div>
    </section>
  );
}
