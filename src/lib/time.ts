export interface CountdownParts {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

export function getCountdownParts(targetISO: string, nowMs: number = Date.now()): CountdownParts {
  const targetMs = Date.parse(targetISO);
  if (Number.isNaN(targetMs)) {
    return { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const diff = Math.max(0, targetMs - nowMs);
  if (diff === 0) {
    return { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { totalMs: diff, days, hours, minutes, seconds, reached: false };
}

export function formatISTDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Date to be announced";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatISTTimeRange(startISO: string, endISO?: string | null): string {
  const start = new Date(startISO);
  if (Number.isNaN(start.getTime())) return "Time to be announced";
  const fmt = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  if (!endISO) return `${fmt.format(start)} IST`;
  const end = new Date(endISO);
  if (Number.isNaN(end.getTime())) return `${fmt.format(start)} IST`;
  return `${fmt.format(start)} – ${fmt.format(end)} IST`;
}

export function formatUTCStamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ISO timestamp for UTC conversion: ${iso}`);
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}` +
    `T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}
