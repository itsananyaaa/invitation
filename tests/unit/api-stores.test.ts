import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { cleanupTestDataDir } from "./setup";
import { resetRateLimitsForTest } from "@/server/rateLimit";
import { POST as rsvpPost } from "../../app/api/rsvp/route";
import { GET as rsvpExport } from "../../app/api/rsvp/export/route";
import { GET as blessingsGet, POST as blessingsPost } from "../../app/api/blessings/route";
import { POST as blessingsHide } from "../../app/api/blessings/hide/route";
import { UpstashReplyStore } from "@/server/stores/upstashStore";
import { SupabaseReplyStore } from "@/server/stores/supabaseStore";

function jsonRequest(url: string, method: string, body?: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(url, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("RSVP & Blessings API routes and stores", () => {
  beforeEach(() => {
    cleanupTestDataDir();
    resetRateLimitsForTest();
    process.env.ADMIN_TOKEN = "test-admin-secret";
    delete process.env.FORCE_STORAGE_UNAVAILABLE;
  });

  it("validates RSVP, rejects unknown keys & honeypot, normalizes decline, and deduplicates", async () => {
    // Unknown key rejected
    const badKey = await rsvpPost(
      jsonRequest("http://localhost/api/rsvp", "POST", {
        guestName: "Ananya",
        attending: true,
        guestCount: 2,
        events: ["muhurtham"],
        clientRequestId: "req-unknown-1",
        extraField: "nope",
      })
    );
    expect(badKey.status).toBe(400);

    // Honeypot rejected
    const spam = await rsvpPost(
      jsonRequest("http://localhost/api/rsvp", "POST", {
        guestName: "Bot",
        attending: true,
        guestCount: 1,
        events: ["muhurtham"],
        clientRequestId: "req-bot-1",
        website: "https://spam.example.com",
      })
    );
    expect(spam.status).toBe(400);

    // Attending RSVP persists cleanly
    const first = await rsvpPost(
      jsonRequest("http://localhost/api/rsvp", "POST", {
        guestName: "Meera Nair",
        attending: true,
        guestCount: 2,
        events: ["muhurtham", "sadya"],
        clientRequestId: "req-meera-1",
      })
    );
    expect(first.status).toBe(200);
    const firstJson = await first.json();
    expect(firstJson.ok).toBe(true);
    expect(firstJson.storageKind).toBe("server-local");

    // Re-submit with decline updates existing record and normalizes guestCount=0, events=[]
    const update = await rsvpPost(
      jsonRequest("http://localhost/api/rsvp", "POST", {
        guestName: "  meera   nair ",
        attending: false,
        guestCount: 4,
        events: ["muhurtham"],
        clientRequestId: "req-meera-2",
      })
    );
    expect(update.status).toBe(200);
    const updateJson = await update.json();
    expect(updateJson.record.attending).toBe(false);
    expect(updateJson.record.guestCount).toBe(0);
    expect(updateJson.record.events).toEqual([]);

    // Export requires ADMIN_TOKEN
    const unauth = await rsvpExport(new NextRequest("http://localhost/api/rsvp/export"));
    expect(unauth.status).toBe(401);

    const authed = await rsvpExport(
      new NextRequest("http://localhost/api/rsvp/export", {
        headers: { authorization: "Bearer test-admin-secret" },
      })
    );
    expect(authed.status).toBe(200);
    const csv = await authed.text();
    // Should contain exactly 1 data row (header + 1 updated row)
    expect(csv.trim().split("\n")).toHaveLength(2);
    expect(csv).toContain("meera nair");
  });

  it("returns 503 STORAGE_NOT_CONFIGURED when storage is unavailable", async () => {
    process.env.FORCE_STORAGE_UNAVAILABLE = "true";
    const res = await rsvpPost(
      jsonRequest("http://localhost/api/rsvp", "POST", {
        guestName: "Arjun",
        attending: true,
        guestCount: 1,
        events: ["muhurtham"],
        clientRequestId: "req-unavail-1",
      })
    );
    expect(res.status).toBe(503);
    const json = await res.json();
    expect(json.code).toBe("STORAGE_NOT_CONFIGURED");
  });

  it("handles blessings petals, lamp moderation, admin hide, and privacy", async () => {
    const badUrl = await blessingsPost(
      jsonRequest("http://localhost/api/blessings", "POST", {
        type: "lamp",
        text: "Check out https://evil.example.com",
        clientRequestId: "lamp-bad-1",
      })
    );
    expect(badUrl.status).toBe(400);

    const badPhone = await blessingsPost(
      jsonRequest("http://localhost/api/blessings", "POST", {
        type: "lamp",
        text: "Call me at 9876543210",
        clientRequestId: "lamp-bad-2",
      })
    );
    expect(badPhone.status).toBe(400);

    const petals = await blessingsPost(
      jsonRequest("http://localhost/api/blessings", "POST", {
        type: "petals",
        n: 10,
      })
    );
    expect(petals.status).toBe(200);

    const lampRes = await blessingsPost(
      jsonRequest("http://localhost/api/blessings", "POST", {
        type: "lamp",
        text: "Warm wishes from Kozhikode!",
        name: "Devika",
        clientRequestId: "lamp-good-1",
      })
    );
    expect(lampRes.status).toBe(200);
    const lampJson = await lampRes.json();
    expect(lampJson.count).toBe(11);

    const pub = await blessingsGet();
    const pubJson = await pub.json();
    expect(pubJson.count).toBe(11);
    expect(pubJson.lamps).toHaveLength(1);
    expect(Object.keys(pubJson.lamps[0]).sort()).toEqual(["createdAt", "id", "name", "text"]);

    // Admin hide requires token
    const unauthHide = await blessingsHide(
      jsonRequest("http://localhost/api/blessings/hide", "POST", { id: lampJson.lamp.id })
    );
    expect(unauthHide.status).toBe(401);

    const authedHide = await blessingsHide(
      jsonRequest(
        "http://localhost/api/blessings/hide",
        "POST",
        { id: lampJson.lamp.id },
        { "x-admin-token": "test-admin-secret" }
      )
    );
    expect(authedHide.status).toBe(200);

    const pubAfter = await (await blessingsGet()).json();
    expect(pubAfter.lamps).toHaveLength(0);
  });

  it("supports Upstash and Supabase adapters with mocked fetch", async () => {
    const fetchMock = vi.fn().mockImplementation(async (_url: string, init?: RequestInit) => {
      const bodyStr = String(init?.body ?? "");
      if (bodyStr.includes('"HGET"')) {
        return new Response(JSON.stringify({ result: null }), { status: 200 });
      }
      if (bodyStr.includes('"HSET"')) {
        return new Response(JSON.stringify({ result: 1 }), { status: 200 });
      }
      return new Response(
        JSON.stringify([
          {
            id: "sb-1",
            nameHash: "h1",
            clientRequestId: "c1",
            guestName: "Kiran",
            attending: true,
            guestCount: 1,
            events: ["muhurtham"],
            mealPreference: "",
            dietary: "",
            message: "",
            createdAt: "2026-12-08T00:00:00Z",
            updatedAt: "2026-12-08T00:00:00Z",
          },
        ]),
        { status: 200 }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const upstash = new UpstashReplyStore({ url: "https://upstash.test", token: "tok" });
    const upRes = await upstash.upsertReply({
      nameHash: "h1",
      clientRequestId: "c1",
      guestName: "Kiran",
      attending: true,
      guestCount: 1,
      events: ["muhurtham"],
      mealPreference: "",
      dietary: "",
      message: "",
    });
    expect(upRes.guestName).toBe("Kiran");

    const sb = new SupabaseReplyStore({
      url: "https://sb.test",
      serviceRoleKey: "sb-key",
    });
    const sbRes = await sb.upsertReply({
      nameHash: "h1",
      clientRequestId: "c1",
      guestName: "Kiran",
      attending: true,
      guestCount: 1,
      events: ["muhurtham"],
      mealPreference: "",
      dietary: "",
      message: "",
    });
    expect(sbRes.id).toBe("sb-1");

    vi.unstubAllGlobals();
  });
});
