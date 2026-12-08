"use client";

import React, { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "@/config/chapters";
import { weddingConfig } from "@/config/wedding.config";
import {
  getDemoBlessingsFromDevice,
  saveDemoBlessingToDevice,
} from "@/lib/browserDemoStore";
import type { PublicBlessingLamp, StorageKind } from "@/server/stores/types";
import { Button } from "@/components/ui/Button";
import { useUIStore } from "@/stores/uiStore";

type LampUiItem = PublicBlessingLamp & {
  sendState?: "sending" | "sent" | "error";
};

export function BlessingsChapter() {
  const chapter = CHAPTERS[10]!;
  const blessingsCount = useUIStore((s) => s.blessingsCount);
  const setBlessingsCount = useUIStore((s) => s.setBlessingsCount);
  const triggerPetalShower = useUIStore((s) => s.triggerPetalShower);
  const announce = useUIStore((s) => s.announce);

  const [lamps, setLamps] = useState<LampUiItem[]>([]);
  const [storageKind, setStorageKind] = useState<StorageKind>("server-local");
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const pendingPetalsRef = useRef(0);
  const flushTimerRef = useRef<number | null>(null);
  const lastLampSubmitRef = useRef<string>("");

  useEffect(() => {
    void fetch("/api/blessings")
      .then((r) => r.json())
      .then((data: { count?: number; lamps?: PublicBlessingLamp[]; storageKind?: string }) => {
        if (data.storageKind === "device-only") {
          setStorageKind("device-only");
          const local = getDemoBlessingsFromDevice();
          setBlessingsCount(local.count);
          setLamps(local.lamps);
        } else {
          if (data.storageKind === "remote" || data.storageKind === "server-local") {
            setStorageKind(data.storageKind);
          }
          setBlessingsCount(data.count ?? 0);
          setLamps(data.lamps ?? []);
        }
      })
      .catch(() => {});
  }, [setBlessingsCount]);

  const flushPetals = () => {
    flushTimerRef.current = null;
    const n = Math.min(25, pendingPetalsRef.current);
    if (n <= 0) return;
    pendingPetalsRef.current = Math.max(0, pendingPetalsRef.current - n);

    void fetch("/api/blessings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "petals", n }),
    })
      .then(async (r) => {
        const json = (await r.json()) as { ok?: boolean; code?: string; count?: number };
        if (r.ok && typeof json.count === "number") {
          setBlessingsCount(Math.max(useUIStore.getState().blessingsCount, json.count));
        } else if (json.code === "DISK_READONLY_DEMO") {
          setStorageKind("device-only");
          const local = saveDemoBlessingToDevice({ addCount: n });
          setBlessingsCount(local.count);
        }
      })
      .catch(() => {});

    if (pendingPetalsRef.current > 0) {
      flushTimerRef.current = window.setTimeout(flushPetals, 3000);
    }
  };

  const handleShowerPetals = () => {
    const next = blessingsCount + 1;
    setBlessingsCount(next);
    triggerPetalShower();
    pendingPetalsRef.current += 1;
    announce(`Jasmine petals showered. Total blessings: ${next}`);
    if (flushTimerRef.current === null) {
      flushTimerRef.current = window.setTimeout(flushPetals, 3000);
    }
  };

  const sendLamp = async (lampText: string, lampName: string, reqId: string, tempId: string) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/blessings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "lamp",
          text: lampText,
          name: lampName,
          clientRequestId: reqId,
          website,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        code?: string;
        count?: number;
        lamp?: PublicBlessingLamp;
        message?: string;
      };

      if (res.ok && json.ok && json.lamp) {
        setLamps((prev) =>
          prev.map((l) => (l.id === tempId ? { ...json.lamp!, sendState: "sent" } : l))
        );
        if (typeof json.count === "number") {
          setBlessingsCount(json.count);
        }
        announce("Blessing lamp lit and saved.");
        return;
      }

      if (json.code === "DISK_READONLY_DEMO") {
        setStorageKind("device-only");
        const demoLamp: PublicBlessingLamp = {
          id: tempId,
          text: lampText,
          ...(lampName ? { name: lampName } : {}),
          createdAt: new Date().toISOString(),
        };
        const local = saveDemoBlessingToDevice({ lamp: demoLamp });
        setBlessingsCount(local.count);
        setLamps((prev) =>
          prev.map((l) => (l.id === tempId ? { ...demoLamp, sendState: "sent" } : l))
        );
        return;
      }

      setFormError(json.message ?? "Could not post blessing.");
      setLamps((prev) =>
        prev.map((l) => (l.id === tempId ? { ...l, sendState: "error" } : l))
      );
    } catch {
      setLamps((prev) =>
        prev.map((l) => (l.id === tempId ? { ...l, sendState: "error" } : l))
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLampSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) {
      setFormError("Please write a short blessing first.");
      return;
    }
    if (clean.length > weddingConfig.blessings.maxLen) {
      setFormError(`Please keep blessings within ${weddingConfig.blessings.maxLen} characters.`);
      return;
    }
    setFormError("");

    const tempId = `temp-${Date.now()}`;
    const reqId = `lamp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    lastLampSubmitRef.current = reqId;
    const cleanName = name.trim();

    setLamps((prev) => [
      {
        id: tempId,
        text: clean,
        ...(cleanName ? { name: cleanName } : {}),
        createdAt: new Date().toISOString(),
        sendState: "sending",
      },
      ...prev,
    ]);
    setBlessingsCount(blessingsCount + 1);
    setText("");
    setName("");
    void sendLamp(clean, cleanName, reqId, tempId);
  };

  const maxVisibleLamps =
    typeof window !== "undefined" && window.innerWidth < 768 ? 30 : weddingConfig.blessings.publicLimit;
  const visibleLamps = lamps.slice(0, maxVisibleLamps);

  return (
    <section
      id={chapter.slug}
      aria-label={chapter.a11yLabel}
      className="pointer-events-none relative z-10 flex flex-col justify-end"
      style={{ minHeight: `${chapter.scrollSpanVh}vh` }}
    >
      <div className="cinema-scrim-bottom pointer-events-auto w-full px-4 pb-24 pt-20 text-[#FFF8E9]">
        <div className="mx-auto max-w-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="cinema-text-shadow text-xs font-semibold uppercase tracking-[0.26em] text-[#E6C98A]">
                Chapter 11 · Kulam Pond &amp; Floating Lamps
              </p>
              <h2 className="font-display cinema-title-shadow mt-1 text-3xl font-semibold text-[#FFF8E9] sm:text-4xl">
                Shower Your Blessings
              </h2>
            </div>
            <div className="rounded-full border border-[#C49A45]/80 bg-[#1B070C]/75 px-4 py-1.5 text-xs font-semibold text-[#E6C98A]">
              {blessingsCount} blessings shared
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={handleShowerPetals} variant="secondary">
              Shower jasmine petals ✿
            </Button>
            <span className="cinema-text-shadow text-xs text-[#D9C5A0]">
              {storageKind === "remote"
                ? "Shared across all guests"
                : storageKind === "device-only"
                  ? "Saved on this device"
                  : "Local guestbook storage"}
            </span>
          </div>

          <form onSubmit={handleLampSubmit} className="mt-4 space-y-3">
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                tabIndex={-1}
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="blessing-text"
                  className="cinema-text-shadow block text-xs font-semibold text-[#E6C98A]"
                >
                  Write a blessing (max {weddingConfig.blessings.maxLen} chars)
                </label>
                <input
                  id="blessing-text"
                  type="text"
                  maxLength={weddingConfig.blessings.maxLen}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Wishing Smrithi & Ved a lifetime of peace and joy"
                  className="mt-1 min-h-[42px] w-full rounded-full border border-[#C49A45]/75 bg-[#120508]/80 px-4 py-2 text-sm text-[#FFF8E9] placeholder-[#D9C5A0]/55"
                />
              </div>

              <div>
                <label
                  htmlFor="blessing-name"
                  className="cinema-text-shadow block text-xs font-semibold text-[#E6C98A]"
                >
                  Your name (optional)
                </label>
                <input
                  id="blessing-name"
                  type="text"
                  maxLength={weddingConfig.blessings.nameMaxLen}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Friend or family"
                  className="mt-1 min-h-[42px] w-full rounded-full border border-[#C49A45]/75 bg-[#120508]/80 px-4 py-2 text-sm text-[#FFF8E9] placeholder-[#D9C5A0]/55"
                />
              </div>
            </div>

            {formError && (
              <p role="alert" className="cinema-text-shadow text-xs font-medium text-[#E6C98A]">
                {formError}
              </p>
            )}

            <Button type="submit" disabled={submitting} variant="primary">
              Float a blessing lamp
            </Button>
          </form>

          {/* Translucent hairline floating blessing pills */}
          {visibleLamps.length > 0 && (
            <ul
              aria-label="Floating blessing lamps"
              className="mt-5 grid max-h-48 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2"
            >
              {visibleLamps.map((lamp) => (
                <li
                  key={lamp.id}
                  className="rounded-xl border border-[#C49A45]/45 bg-[#16060A]/65 p-3 text-xs backdrop-blur-sm"
                >
                  <p className="leading-relaxed text-[#FFF8E9]">&ldquo;{lamp.text}&rdquo;</p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#E6C98A]">
                    <span>{lamp.name ? `— ${lamp.name}` : "— Guest blessing"}</span>
                    <span>
                      {lamp.sendState === "sending" && "Sending..."}
                      {lamp.sendState === "sent" && "Sent ✓"}
                      {lamp.sendState === "error" && (
                        <button
                          type="button"
                          onClick={() =>
                            void sendLamp(
                              lamp.text,
                              lamp.name ?? "",
                              lastLampSubmitRef.current || `retry-${lamp.id}`,
                              lamp.id
                            )
                          }
                          className="underline"
                        >
                          Retry
                        </button>
                      )}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
