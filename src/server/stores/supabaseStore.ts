import crypto from "node:crypto";
import type {
  BlessingStore,
  PublicBlessingLamp,
  ReplyRecord,
  ReplyStore,
} from "./types";

interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
}

async function sbFetch<T>(
  cfg: SupabaseConfig,
  endpoint: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${cfg.url.replace(/\/$/, "")}/rest/v1/${endpoint}`, {
    ...init,
    headers: {
      apikey: cfg.serviceRoleKey,
      Authorization: `Bearer ${cfg.serviceRoleKey}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    throw new Error(`Supabase REST error ${res.status}`);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

export class SupabaseReplyStore implements ReplyStore {
  public readonly kind = "remote" as const;

  constructor(private readonly cfg: SupabaseConfig) {}

  public async listReplies(): Promise<ReplyRecord[]> {
    return (
      (await sbFetch<ReplyRecord[]>(
        this.cfg,
        "rsvps?select=*&order=updatedAt.desc"
      )) ?? []
    );
  }

  public async upsertReply(
    input: Omit<ReplyRecord, "id" | "createdAt" | "updatedAt">
  ): Promise<ReplyRecord> {
    const now = new Date().toISOString();
    const rows = await sbFetch<ReplyRecord[]>(
      this.cfg,
      "rsvps?on_conflict=nameHash",
      {
        method: "POST",
        headers: {
          Prefer: "resolution=merge-duplicates,return=representation",
        },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          ...input,
          updatedAt: now,
        }),
      }
    );
    return rows[0]!;
  }
}

export class SupabaseBlessingStore implements BlessingStore {
  public readonly kind = "remote" as const;

  constructor(private readonly cfg: SupabaseConfig) {}

  public async getPublic(limit: number): Promise<{ count: number; lamps: PublicBlessingLamp[] }> {
    const [counterRows, lampRows] = await Promise.all([
      sbFetch<Array<{ count: number }>>(this.cfg, "blessing_counter?id=eq.1&select=count"),
      sbFetch<PublicBlessingLamp[]>(
        this.cfg,
        `blessings?hidden=eq.false&select=id,text,name,createdAt&order=createdAt.desc&limit=${limit}`
      ),
    ]);
    return {
      count: counterRows?.[0]?.count ?? 0,
      lamps: lampRows ?? [],
    };
  }

  public async incrementPetals(n: number): Promise<{ count: number }> {
    const current = await this.getPublic(1);
    const next = current.count + n;
    await sbFetch(this.cfg, "blessing_counter?id=eq.1", {
      method: "PATCH",
      body: JSON.stringify({ count: next }),
    });
    return { count: next };
  }

  public async addLamp(lamp: {
    text: string;
    name?: string;
    clientRequestId: string;
  }): Promise<{ count: number; lamp: PublicBlessingLamp }> {
    const created: PublicBlessingLamp = {
      id: crypto.randomUUID(),
      text: lamp.text,
      ...(lamp.name ? { name: lamp.name } : {}),
      createdAt: new Date().toISOString(),
    };
    await sbFetch(this.cfg, "blessings", {
      method: "POST",
      body: JSON.stringify({
        ...created,
        clientRequestId: lamp.clientRequestId,
        hidden: false,
      }),
    });
    const { count } = await this.incrementPetals(1);
    return { count, lamp: created };
  }

  public async hideLamp(id: string): Promise<boolean> {
    await sbFetch(this.cfg, `blessings?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ hidden: true }),
    });
    return true;
  }
}
