import { describe, expect, it } from "vitest";
import { weddingConfig } from "@/config/wedding.config";
import { weddingConfigSchema, unwrap } from "@/config/wedding.schema";
import { CHAPTERS } from "@/config/chapters";

describe("wedding.config & cultural rules", () => {
  it("passes strict Zod validation", () => {
    expect(() => weddingConfigSchema.parse(weddingConfig)).not.toThrow();
  });

  it("keeps madhuramKodukkal off by default and whatsapp unverified", () => {
    expect(weddingConfig.features.madhuramKodukkal).toBe(false);
    expect(weddingConfig.contact.whatsapp.verified).toBe(false);
    expect(weddingConfig.contact.whatsapp.number).toBeNull();
  });

  it("orders the 19 enabled Sadya dishes in documented Kerala Tourism sequence", () => {
    const enabled = weddingConfig.sadya.filter((d) => d.enabled).map((d) => d.en);
    expect(enabled).toEqual([
      "Upperi",
      "Sharkara Varatti",
      "Pappadam",
      "Mango Pickle",
      "Inji Curry",
      "Thoran",
      "Avial",
      "Kaalan",
      "Olan",
      "Erissery",
      "Pachadi",
      "Kichadi",
      "Rasam",
      "Sambar",
      "Parippu with Ghee",
      "Kerala Matta Rice",
      "Ada Pradhaman",
      "Palada Payasam",
      "Nendran Banana",
    ]);
    const naranga = weddingConfig.sadya.find((d) => d.id === "naranga-curry");
    expect(naranga?.enabled).toBe(false);
  });

  it("never states deepastambham tier count or evening muhurtham in public copy", () => {
    const publicStrings = [
      weddingConfig.couple.welcomeLine,
      weddingConfig.couple.templeInvitationLine,
      weddingConfig.couple.closingLine,
      ...weddingConfig.events.map((e) => `${e.title.en} ${e.meaning} ${e.description}`),
      ...weddingConfig.venue.travelNotes.map((n) => `${n.title} ${n.body}`),
    ]
      .join(" ")
      .toLowerCase();

    expect(publicStrings).not.toContain("thirteen");
    expect(publicStrings).not.toContain("eleven");
    expect(publicStrings).not.toContain("gopuram");
    expect(publicStrings).not.toContain("kolam");
    expect(publicStrings).not.toMatch(/\bkuthuvilakku\b/);
    expect(publicStrings).not.toMatch(/\bvikram\b/);
    expect(publicStrings).not.toMatch(/\bnila\b/);

    const muhurthamEvent = weddingConfig.events.find((e) => e.id === "muhurtham");
    expect(muhurthamEvent?.description.toLowerCase()).not.toContain("evening");
    const muhurthamStart = unwrap(weddingConfig.schedule.muhurtham.startISO);
    expect(muhurthamStart).toContain("T09:15:00+05:30");
  });

  it("defines 12 chapters with portrait, landscape, and ultrawide keyframes", () => {
    expect(CHAPTERS).toHaveLength(12);
    for (const ch of CHAPTERS) {
      expect(ch.keyframes.portrait).toHaveLength(2);
      expect(ch.keyframes.landscape).toHaveLength(2);
      expect(ch.keyframes.ultrawide).toHaveLength(2);
      expect(ch.a11yLabel.length).toBeGreaterThan(10);
    }
  });
});
