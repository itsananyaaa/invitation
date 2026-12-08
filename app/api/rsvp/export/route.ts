import { NextRequest, NextResponse } from "next/server";
import { getStores } from "@/server/stores";

function csvCell(v: string | number | boolean): string {
  const s = String(v).replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET(req: NextRequest) {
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

  try {
    const { replyStore } = getStores();
    const rows = await replyStore.listReplies();
    const header = [
      "id",
      "guestName",
      "attending",
      "guestCount",
      "events",
      "mealPreference",
      "dietary",
      "message",
      "updatedAt",
    ].join(",");

    const csvRows = rows.map((r) =>
      [
        csvCell(r.id),
        csvCell(r.guestName),
        csvCell(r.attending),
        csvCell(r.guestCount),
        csvCell(r.events.join("; ")),
        csvCell(r.mealPreference),
        csvCell(r.dietary),
        csvCell(r.message),
        csvCell(r.updatedAt),
      ].join(",")
    );

    return new NextResponse([header, ...csvRows].join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="rsvp-export.csv"',
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, code: "STORAGE_NOT_CONFIGURED" },
      { status: 503 }
    );
  }
}
