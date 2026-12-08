"use client";

import type { PublicBlessingLamp } from "@/server/stores/types";

const DEMO_RSVP_KEY = "smrithi-ved-demo-rsvps";
const DEMO_BLESSINGS_KEY = "smrithi-ved-demo-blessings";

export interface DemoRsvpEntry {
  guestName: string;
  attending: boolean;
  guestCount: number;
  events: string[];
  mealPreference: string;
  dietary: string;
  message: string;
  updatedAt: string;
}

export function saveDemoRsvpToDevice(entry: DemoRsvpEntry): boolean {
  try {
    const raw = window.localStorage.getItem(DEMO_RSVP_KEY);
    const list: DemoRsvpEntry[] = raw ? (JSON.parse(raw) as DemoRsvpEntry[]) : [];
    const norm = entry.guestName.trim().toLowerCase();
    const filtered = list.filter((item) => item.guestName.trim().toLowerCase() !== norm);
    filtered.push(entry);
    window.localStorage.setItem(DEMO_RSVP_KEY, JSON.stringify(filtered));
    return true;
  } catch {
    return false;
  }
}

export function getDemoBlessingsFromDevice(): { count: number; lamps: PublicBlessingLamp[] } {
  try {
    const raw = window.localStorage.getItem(DEMO_BLESSINGS_KEY);
    if (!raw) return { count: 0, lamps: [] };
    return JSON.parse(raw) as { count: number; lamps: PublicBlessingLamp[] };
  } catch {
    return { count: 0, lamps: [] };
  }
}

export function saveDemoBlessingToDevice(update: {
  addCount?: number;
  lamp?: PublicBlessingLamp;
}): { count: number; lamps: PublicBlessingLamp[] } {
  const current = getDemoBlessingsFromDevice();
  const nextCount = current.count + (update.addCount ?? 0) + (update.lamp ? 1 : 0);
  const nextLamps = update.lamp ? [update.lamp, ...current.lamps].slice(0, 60) : current.lamps;
  const nextState = { count: nextCount, lamps: nextLamps };
  try {
    window.localStorage.setItem(DEMO_BLESSINGS_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage errors
  }
  return nextState;
}
