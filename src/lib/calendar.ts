import { formatUTCStamp } from "./time";

export interface CalendarEventInput {
  uid: string;
  title: string;
  startISO: string;
  endISO: string;
  location: string;
  description: string;
  isDemo: boolean;
}

function applyDemoPrefix(title: string, isDemo: boolean): string {
  if (!isDemo) return title;
  return title.startsWith("[DEMO]") ? title : `[DEMO] ${title}`;
}

export function buildGoogleCalendarUrl(event: CalendarEventInput): string {
  const startUTC = formatUTCStamp(event.startISO);
  const endUTC = formatUTCStamp(event.endISO);
  const title = applyDemoPrefix(event.title, event.isDemo);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${startUTC}/${endUTC}`,
    location: event.location,
    details: event.description,
    ctz: "Asia/Kolkata",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeICS(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function buildICSContent(event: CalendarEventInput): string {
  const startUTC = formatUTCStamp(event.startISO);
  const endUTC = formatUTCStamp(event.endISO);
  const dtStamp = formatUTCStamp("2026-12-08T00:00:00Z");
  const title = applyDemoPrefix(event.title, event.isDemo);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Smrithi and Ved//Kerala Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${startUTC}`,
    `DTEND:${endUTC}`,
    `SUMMARY:${escapeICS(title)}`,
    `LOCATION:${escapeICS(event.location)}`,
    `DESCRIPTION:${escapeICS(event.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n") + "\r\n";
}
