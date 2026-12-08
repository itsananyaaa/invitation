import { NextResponse } from "next/server";
import { weddingConfig } from "@/config/wedding.config";
import { getStores } from "@/server/stores";

export async function GET() {
  try {
    const { replyStore } = getStores();
    return NextResponse.json({
      ok: true,
      mode: weddingConfig.schedule.mode,
      storageKind: replyStore.kind,
    });
  } catch {
    return NextResponse.json({
      ok: true,
      mode: weddingConfig.schedule.mode,
      storageKind: weddingConfig.schedule.mode === "demo" ? "device-only" : "unconfigured",
    });
  }
}
