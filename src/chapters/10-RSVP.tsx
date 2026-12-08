"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import { unwrap } from "@/config/wedding.schema";
import { saveDemoRsvpToDevice } from "@/lib/browserDemoStore";
import { rsvpInputSchema } from "@/server/schemas";
import { Button } from "@/components/ui/Button";
import { useUIStore } from "@/stores/uiStore";

type SubmitStatus = "idle" | "sending" | "confirmed" | "error";

export function RSVPChapter() {
  const chapter = CHAPTERS[9]!;
  const reducedMotion = useUIStore((s) => s.reducedMotion);
  const announce = useUIStore((s) => s.announce);

  const nameId = useId();
  const guestsId = useId();
  const errNameId = useId();
  const errGuestsId = useId();

  const nameInputRef = useRef<HTMLInputElement>(null);
  const guestsInputRef = useRef<HTMLSelectElement>(null);

  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(1);
  const [events, setEvents] = useState<string[]>([...weddingConfig.rsvp.events]);
  const [mealPreference, setMealPreference] = useState(
    weddingConfig.rsvp.mealOptions[0] ?? ""
  );
  const [dietary, setDietary] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [holdProgress, setHoldProgress] = useState(0);

  const holdTimerRef = useRef<number | null>(null);
  const requestIdRef = useRef<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const paramName = params.get("guest");
    if (paramName && !guestName) {
      setGuestName(paramName.slice(0, 80));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleEvent = (evId: string) => {
    setEvents((prev) =>
      prev.includes(evId) ? prev.filter((x) => x !== evId) : [...prev, evId]
    );
  };

  const getNewClientRequestId = () => {
    if (!requestIdRef.current) {
      requestIdRef.current =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
    return requestIdRef.current;
  };

  const submitRsvp = async () => {
    if (status === "sending") return;

    const payload = {
      guestName: guestName.trim(),
      attending,
      guestCount: attending ? guestCount : 0,
      events: attending ? events : [],
      mealPreference,
      dietary: dietary.trim(),
      message: message.trim(),
      clientRequestId: getNewClientRequestId(),
      website,
    };

    const parsed = rsvpInputSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrs[key]) nextErrs[key] = issue.message;
      }
      setFieldErrors(nextErrs);
      if (nextErrs.guestName) {
        nameInputRef.current?.focus();
      } else if (nextErrs.guestCount) {
        guestsInputRef.current?.focus();
      }
      announce(Object.values(nextErrs)[0] ?? "Please check your RSVP details.");
      return;
    }

    setFieldErrors({});
    setStatus("sending");
    setStatusMessage("Sending your reply...");

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        code?: string;
        storageKind?: "remote" | "server-local" | "device-only";
        message?: string;
      };

      if (res.ok && json.ok) {
        requestIdRef.current = "";
        setStatus("confirmed");
        const wording =
          json.storageKind === "remote"
            ? "Your reply has been sent to the families."
            : "Saved locally with heartfelt thanks.";
        setStatusMessage(wording);
        announce(`Thank you, ${parsed.data.guestName}. ${wording}`);
        return;
      }

      if (json.code === "DISK_READONLY_DEMO") {
        saveDemoRsvpToDevice({
          guestName: parsed.data.guestName,
          attending: parsed.data.attending,
          guestCount: parsed.data.guestCount,
          events: parsed.data.events,
          mealPreference: parsed.data.mealPreference ?? "",
          dietary: parsed.data.dietary ?? "",
          message: parsed.data.message ?? "",
          updatedAt: new Date().toISOString(),
        });
        requestIdRef.current = "";
        setStatus("confirmed");
        const msg = `Thank you, ${parsed.data.guestName}. Your RSVP has been recorded on this device.`;
        setStatusMessage(msg);
        announce(msg);
        return;
      }

      setStatus("error");
      const errMsg =
        json.code === "STORAGE_NOT_CONFIGURED"
          ? "Replies can't be saved right now. Please try again or call the family coordinator."
          : json.message ?? "Could not save your reply. Please try again.";
      setStatusMessage(errMsg);
      announce(errMsg);
    } catch {
      setStatus("error");
      const netMsg = "Network error while saving your reply. Your details are still here to retry.";
      setStatusMessage(netMsg);
      announce(netMsg);
    }
  };

  const startHold = () => {
    if (status === "sending") return;
    if (reducedMotion) {
      void submitRsvp();
      return;
    }
    const start = performance.now();
    const tick = () => {
      const elapsed = performance.now() - start;
      const p = Math.min(1, elapsed / 700);
      setHoldProgress(p);
      if (p >= 1) {
        holdTimerRef.current = null;
        setHoldProgress(0);
        void submitRsvp();
        return;
      }
      holdTimerRef.current = window.requestAnimationFrame(tick);
    };
    holdTimerRef.current = window.requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    if (holdTimerRef.current !== null) {
      window.cancelAnimationFrame(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldProgress(0);
  };

  const phoneDisplay = unwrap(weddingConfig.contact.phone.display);
  const phoneTel = unwrap(weddingConfig.contact.phone.tel);

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col items-center justify-end px-4 pb-24 pt-16"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      {/* Vintage Dark Rosewood & Antique Brass Scroll */}
      <div className="pointer-events-auto mx-auto w-full max-w-lg">
        {/* Top Wooden & Brass Scroll Roller */}
        <div className="relative flex items-center px-1" aria-hidden="true">
          <span className="vintage-scroll-finial shrink-0" />
          <div className="vintage-scroll-roller -mx-1 flex-1" />
          <span className="vintage-scroll-finial shrink-0" />
        </div>

        {/* Scroll Parchment Body (Deep Rosewood-Obsidian) */}
        <div className="vintage-scroll-sheet mx-3 px-6 py-5 text-[#FFF8E9] backdrop-blur-md sm:mx-4 sm:px-8">
          <div className="border-b border-[#C49A45]/45 pb-3 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E6C98A]">
              ✦ Chapter 10 · Seal Your Reply ✦
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#FFF8E9] sm:text-4xl">
              Your RSVP
            </h2>
          </div>

          {status === "confirmed" ? (
            <div role="status" className="py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#E6C98A] bg-[#651C27] font-display text-2xl text-[#FFF8E9]">
                ✓
              </div>
              <h3 className="font-display mt-3 text-2xl font-semibold text-[#FFF8E9]">
                Thank you, {guestName.trim()}
              </h3>
              <p className="mt-1.5 text-sm text-[#E6C98A]">{statusMessage}</p>
              <Button
                variant="secondary"
                className="mt-4 text-xs"
                onClick={() => setStatus("idle")}
              >
                Update reply
              </Button>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                void submitRsvp();
              }}
              className="mt-4 space-y-3"
            >
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="rsvp-website">Website</label>
                <input
                  id="rsvp-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor={nameId} className="block text-xs font-semibold text-[#E6C98A]">
                  Your full name <span className="text-[#FFF8E9]">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id={nameId}
                  name="guestName"
                  type="text"
                  required
                  aria-required="true"
                  aria-invalid={!!fieldErrors.guestName}
                  aria-describedby={fieldErrors.guestName ? errNameId : undefined}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1 min-h-[42px] w-full rounded-md border border-[#C49A45]/70 bg-[#120508]/80 px-3 py-2 text-sm text-[#FFF8E9] placeholder-[#D9C5A0]/55 focus:border-[#E6C98A]"
                />
                {fieldErrors.guestName && (
                  <p id={errNameId} className="mt-1 text-xs font-medium text-[#E6C98A]">
                    {fieldErrors.guestName}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="text-xs font-semibold text-[#E6C98A]">
                  Will you join us?
                </legend>
                <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                  <label className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-md border border-[#C49A45]/60 bg-[#120508]/70 px-3 py-2 text-xs font-medium text-[#FFF8E9]">
                    <input
                      type="radio"
                      name="attending"
                      checked={attending}
                      onChange={() => setAttending(true)}
                      className="accent-[#C49A45]"
                    />
                    Joyfully attending
                  </label>
                  <label className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-md border border-[#C49A45]/60 bg-[#120508]/70 px-3 py-2 text-xs font-medium text-[#FFF8E9]">
                    <input
                      type="radio"
                      name="attending"
                      checked={!attending}
                      onChange={() => setAttending(false)}
                      className="accent-[#C49A45]"
                    />
                    Unable to attend
                  </label>
                </div>
              </fieldset>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor={guestsId} className="block text-xs font-semibold text-[#E6C98A]">
                    Number of guests
                  </label>
                  <select
                    ref={guestsInputRef}
                    id={guestsId}
                    disabled={!attending}
                    aria-invalid={!!fieldErrors.guestCount}
                    aria-describedby={fieldErrors.guestCount ? errGuestsId : undefined}
                    value={attending ? guestCount : 0}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="mt-1 min-h-[42px] w-full rounded-md border border-[#C49A45]/70 bg-[#120508]/85 px-3 py-2 text-sm text-[#FFF8E9] disabled:opacity-50"
                  >
                    {!attending && <option value={0}>0 guests</option>}
                    {Array.from({ length: weddingConfig.rsvp.maxGuests }, (_, i) => i + 1).map(
                      (n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "guest" : "guests"}
                        </option>
                      )
                    )}
                  </select>
                  {fieldErrors.guestCount && (
                    <p id={errGuestsId} className="mt-1 text-xs font-medium text-[#E6C98A]">
                      {fieldErrors.guestCount}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="rsvp-meal" className="block text-xs font-semibold text-[#E6C98A]">
                    Sadya / meal preference
                  </label>
                  <select
                    id="rsvp-meal"
                    disabled={!attending}
                    value={mealPreference}
                    onChange={(e) => setMealPreference(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-md border border-[#C49A45]/70 bg-[#120508]/85 px-3 py-2 text-sm text-[#FFF8E9] disabled:opacity-50"
                  >
                    {weddingConfig.rsvp.mealOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <fieldset disabled={!attending}>
                <legend className="text-xs font-semibold text-[#E6C98A]">
                  Celebrations attending
                </legend>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {weddingConfig.rsvp.events.map((evId) => (
                    <label
                      key={evId}
                      className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#C49A45]/60 bg-[#120508]/70 px-3 py-1 text-xs capitalize text-[#FFF8E9]"
                    >
                      <input
                        type="checkbox"
                        checked={attending && events.includes(evId)}
                        onChange={() => toggleEvent(evId)}
                        className="accent-[#C49A45]"
                      />
                      {evId}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="rsvp-dietary" className="block text-xs font-semibold text-[#E6C98A]">
                  Dietary notes (optional)
                </label>
                <input
                  id="rsvp-dietary"
                  type="text"
                  maxLength={weddingConfig.rsvp.dietaryMaxLen}
                  value={dietary}
                  onChange={(e) => setDietary(e.target.value)}
                  placeholder="Allergies or accessibility requests"
                  className="mt-1 min-h-[42px] w-full rounded-md border border-[#C49A45]/70 bg-[#120508]/80 px-3 py-2 text-sm text-[#FFF8E9] placeholder-[#D9C5A0]/55"
                />
              </div>

              <div>
                <label htmlFor="rsvp-message" className="block text-xs font-semibold text-[#E6C98A]">
                  Warm note for the families (optional)
                </label>
                <textarea
                  id="rsvp-message"
                  rows={2}
                  maxLength={weddingConfig.rsvp.messageMaxLen}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#C49A45]/70 bg-[#120508]/80 px-3 py-2 text-sm text-[#FFF8E9]"
                />
              </div>

              {status === "error" && (
                <div
                  role="alert"
                  className="rounded-md border border-[#E6C98A]/60 bg-[#651C27]/40 p-3 text-xs text-[#FFF8E9]"
                >
                  <p className="font-semibold">{statusMessage}</p>
                  <p className="mt-1">
                    Fallback phone:{" "}
                    <a href={`tel:${phoneTel}`} className="underline">
                      {phoneDisplay}
                    </a>
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onPointerDown={startHold}
                  onPointerUp={cancelHold}
                  onPointerLeave={cancelHold}
                  onPointerCancel={cancelHold}
                  disabled={status === "sending"}
                  className="relative min-h-[44px] flex-1 overflow-hidden rounded-md border border-[#C49A45] bg-[#140509] px-4 py-2.5 text-xs font-semibold text-[#E6C98A] disabled:opacity-50"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 bg-[#651C27] transition-none"
                    style={{ width: `${holdProgress * 100}%` }}
                  />
                  <span className="relative z-10">
                    {status === "sending"
                      ? "Sealing..."
                      : holdProgress > 0
                        ? "Keep holding to seal..."
                        : "Hold brass seal (0.7s)"}
                  </span>
                </button>

                <Button type="submit" variant="primary" disabled={status === "sending"}>
                  {status === "sending" ? "Sending..." : "Submit RSVP"}
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Bottom Wooden & Brass Scroll Roller */}
        <div className="relative flex items-center px-1" aria-hidden="true">
          <span className="vintage-scroll-finial shrink-0" />
          <div className="vintage-scroll-roller -mx-1 flex-1" />
          <span className="vintage-scroll-finial shrink-0" />
        </div>
      </div>
    </section>
  );
}
