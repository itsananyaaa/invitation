import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStores } from "@/server/stores";

const hideSchema = z.object({ id: z.string().min(1) }).strict();

export async function POST(req: NextRequest) {
  const expected = process.env.ADMIN_TOKEN;
  const authHeader = req.headers.get("authorization") ?? "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const tokenHeader = req.headers.get("x-admin-token") ?? "";
  const provided = bearer || tokenHeader;

  if (!expected || provided !== expected) {
    return NextResponse.json(
      { ok: false, code: "UNAUTHORIZED", message: "Valid ADMIN_TOKEN required." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, code: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = hideSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, code: "VALIDATION_ERROR" }, { status: 400 });
  }

  try {
    const { blessingStore } = getStores();
    const ok = await blessingStore.hideLamp(parsed.data.id);
    if (!ok) {
      return NextResponse.json({ ok: false, code: "NOT_FOUND" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, code: "STORAGE_NOT_CONFIGURED" }, { status: 503 });
  }
}
