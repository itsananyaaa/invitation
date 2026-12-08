import { NextRequest, NextResponse } from "next/server";
import { weddingConfig } from "@/config/wedding.config";
import { rsvpInputSchema } from "@/server/schemas";
import { sanitizeText } from "@/server/sanitize";
import { hashNormalizedName } from "@/server/idempotency";
import { checkRateLimit, extractClientIp, hashClientIp } from "@/server/rateLimit";
import { getStores, StorageUnavailableError } from "@/server/stores";

export async function POST(req: NextRequest) {
  const ipHash = hashClientIp(extractClientIp(req.headers));
  const rl = checkRateLimit("rsvp", ipHash, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", message: "Too many attempts. Please try shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = rsvpInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Please check your RSVP details.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json(
      { ok: false, code: "SPAM_REJECTED", message: "Submission rejected." },
      { status: 400 }
    );
  }

  const guestName = sanitizeText(data.guestName, 80);
  if (!guestName) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", message: "Please enter your name." },
      { status: 400 }
    );
  }

  const attending = data.attending;
  const guestCount = attending ? data.guestCount : 0;
  const events = attending ? data.events : [];

  try {
    const { replyStore } = getStores();
    const record = await replyStore.upsertReply({
      nameHash: hashNormalizedName(guestName),
      clientRequestId: data.clientRequestId,
      guestName,
      attending,
      guestCount,
      events,
      mealPreference: sanitizeText(data.mealPreference ?? "", 80),
      dietary: sanitizeText(data.dietary ?? "", weddingConfig.rsvp.dietaryMaxLen),
      message: sanitizeText(data.message ?? "", weddingConfig.rsvp.messageMaxLen),
    });

    return NextResponse.json({
      ok: true,
      storageKind: replyStore.kind,
      record: {
        id: record.id,
        guestName: record.guestName,
        attending: record.attending,
        guestCount: record.guestCount,
        events: record.events,
        updatedAt: record.updatedAt,
      },
    });
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      const readonlyDemo =
        weddingConfig.schedule.mode === "demo" &&
        process.env.FORCE_STORAGE_UNAVAILABLE !== "true";
      return NextResponse.json(
        {
          ok: false,
          code: readonlyDemo ? "DISK_READONLY_DEMO" : "STORAGE_NOT_CONFIGURED",
          storageKind: readonlyDemo ? "device-only" : undefined,
          message: readonlyDemo
            ? "Server disk is read-only; demo device storage required."
            : "Replies cannot be saved right now.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, code: "SERVER_ERROR", message: "Could not save your reply." },
      { status: 500 }
    );
  }
}
