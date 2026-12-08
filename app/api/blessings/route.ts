import { NextRequest, NextResponse } from "next/server";
import { weddingConfig } from "@/config/wedding.config";
import { blessingInputSchema } from "@/server/schemas";
import { sanitizeText } from "@/server/sanitize";
import { moderateBlessingText } from "@/server/moderation";
import { checkRateLimit, extractClientIp, hashClientIp } from "@/server/rateLimit";
import { getStores, StorageUnavailableError } from "@/server/stores";

export async function GET() {
  try {
    const { blessingStore } = getStores();
    const data = await blessingStore.getPublic(weddingConfig.blessings.publicLimit);
    return NextResponse.json(
      {
        count: data.count,
        lamps: data.lamps,
        storageKind: blessingStore.kind,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=5, stale-while-revalidate=10",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        count: 0,
        lamps: [],
        storageKind: weddingConfig.schedule.mode === "demo" ? "device-only" : "unconfigured",
      },
      { status: 200 }
    );
  }
}

export async function POST(req: NextRequest) {
  const ipHash = hashClientIp(extractClientIp(req.headers));
  const rl = checkRateLimit("blessings", ipHash, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", message: "Please wait a moment before sending more." },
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

  const parsed = blessingInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid blessing payload.",
      },
      { status: 400 }
    );
  }

  const input = parsed.data;

  try {
    const { blessingStore } = getStores();

    if (input.type === "petals") {
      const res = await blessingStore.incrementPetals(input.n);
      return NextResponse.json({
        ok: true,
        count: res.count,
        storageKind: blessingStore.kind,
      });
    }

    if (input.website && input.website.trim().length > 0) {
      return NextResponse.json(
        { ok: false, code: "SPAM_REJECTED", message: "Submission rejected." },
        { status: 400 }
      );
    }

    const cleanText = sanitizeText(input.text, weddingConfig.blessings.maxLen);
    const cleanName = sanitizeText(input.name ?? "", weddingConfig.blessings.nameMaxLen);

    if (!cleanText) {
      return NextResponse.json(
        { ok: false, code: "VALIDATION_ERROR", message: "Please write a short blessing." },
        { status: 400 }
      );
    }

    const mod = moderateBlessingText(cleanText);
    if (!mod.allowed) {
      return NextResponse.json(
        { ok: false, code: "MODERATION_REJECTED", message: mod.reason },
        { status: 400 }
      );
    }

    if (cleanName) {
      const nameMod = moderateBlessingText(cleanName);
      if (!nameMod.allowed) {
        return NextResponse.json(
          { ok: false, code: "MODERATION_REJECTED", message: nameMod.reason },
          { status: 400 }
        );
      }
    }

    const created = await blessingStore.addLamp({
      text: cleanText,
      ...(cleanName ? { name: cleanName } : {}),
      clientRequestId: input.clientRequestId,
    });

    return NextResponse.json({
      ok: true,
      count: created.count,
      lamp: created.lamp,
      storageKind: blessingStore.kind,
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
          message: "Blessing storage is unavailable right now.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, code: "SERVER_ERROR", message: "Could not save blessing." },
      { status: 500 }
    );
  }
}
