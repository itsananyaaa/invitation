import { describe, expect, it } from "vitest";
import { buildGoogleCalendarUrl, buildICSContent } from "@/lib/calendar";
import { formatISTDate, formatISTTimeRange, formatUTCStamp, getCountdownParts } from "@/lib/time";

describe("time & calendar IST conversion", () => {
  it("converts Asia/Kolkata +05:30 timestamps accurately to UTC stamps", () => {
    expect(formatUTCStamp("2027-02-07T09:15:00+05:30")).toBe("20270207T034500Z");
    expect(formatUTCStamp("2027-02-07T10:15:00+05:30")).toBe("20270207T044500Z");
  });

  it("formats IST date and time range cleanly", () => {
    const dateStr = formatISTDate("2027-02-07T09:15:00+05:30");
    expect(dateStr).toContain("2027");
    expect(dateStr).toContain("February");
    const timeStr = formatISTTimeRange(
      "2027-02-07T09:15:00+05:30",
      "2027-02-07T10:15:00+05:30"
    );
    expect(timeStr.toLowerCase()).toContain("9:15");
    expect(timeStr).toContain("IST");
  });

  it("stops countdown cleanly at zero when target is reached or passed", () => {
    const future = getCountdownParts(
      "2027-02-07T09:15:00+05:30",
      Date.parse("2027-02-06T09:15:00+05:30")
    );
    expect(future.reached).toBe(false);
    expect(future.days).toBe(1);

    const past = getCountdownParts(
      "2026-01-01T00:00:00+05:30",
      Date.parse("2027-01-01T00:00:00+05:30")
    );
    expect(past).toEqual({
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      reached: true,
    });
  });

  it("builds Google Calendar URL and .ics with [DEMO] prefix in demo mode", () => {
    const input = {
      uid: "test-uid-1",
      title: "Smrithi & Ved — Muhurtham",
      startISO: "2027-02-07T09:15:00+05:30",
      endISO: "2027-02-07T10:15:00+05:30",
      location: "Guruvayur Sree Krishna Temple",
      description: "Morning Muhurtham",
      isDemo: true,
    };

    const gcal = buildGoogleCalendarUrl(input);
    expect(gcal).toContain("20270207T034500Z%2F20270207T044500Z");
    expect(new URL(gcal).searchParams.get("text")).toContain("[DEMO] Smrithi & Ved");

    const ics = buildICSContent(input);
    expect(ics).toContain("DTSTART:20270207T034500Z");
    expect(ics).toContain("DTEND:20270207T044500Z");
    expect(ics).toContain("SUMMARY:[DEMO] Smrithi & Ved — Muhurtham");
    expect(ics).toContain("UID:test-uid-1");

    const liveIcs = buildICSContent({ ...input, isDemo: false });
    expect(liveIcs).toContain("SUMMARY:Smrithi & Ved — Muhurtham");
    expect(liveIcs).not.toContain("[DEMO]");
  });
});
