import crypto from "node:crypto";
import type {
  BlessingStore,
  PublicBlessingLamp,
  ReplyRecord,
  ReplyStore,
  StoredBlessingLamp,
} from "./types";

interface UpstashConfig {
  url: string;
  token: string;
}

async function upstashCommand<T>(cfg: UpstashConfig, command: unknown[]): Promise<T> {
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
  });
  if (!res.ok) {
    throw new Error(`Upstash REST error ${res.status}`);
  }
  const data = (await res.json()) as { result: T; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

const RSVP_HASH_KEY = "sv:rsvps:by_name";
const BLESSING_COUNT_KEY = "sv:blessings:count";
const BLESSING_LAMPS_KEY = "sv:blessings:lamps";

export class UpstashReplyStore implements ReplyStore {
  public readonly kind = "remote" as const;

  constructor(private readonly cfg: UpstashConfig) {}

  public async listReplies(): Promise<ReplyRecord[]> {
    const raw = await upstashCommand<Record<string, string> | null>(this.cfg, [
      "HGETALL",
      RSVP_HASH_KEY,
    ]);
    if (!raw) return [];
    // Upstash REST HGETALL returns either array [k, v, ...] or object depending on version
    const records: ReplyRecord[] = [];
    if (Array.isArray(raw)) {
      for (let i = 1; i < raw.length; i += 2) {
        records.push(JSON.parse(raw[i] as string) as ReplyRecord);
      }
    } else {
      for (const val of Object.values(raw)) {
        records.push(JSON.parse(val) as ReplyRecord);
      }
    }
    return records;
  }

  public async upsertReply(
    input: Omit<ReplyRecord, "id" | "createdAt" | "updatedAt">
  ): Promise<ReplyRecord> {
    const existingRaw = await upstashCommand<string | null>(this.cfg, [
      "HGET",
      RSVP_HASH_KEY,
      input.nameHash,
    ]);
    const prev = existingRaw ? (JSON.parse(existingRaw) as ReplyRecord) : null;
    if (prev && prev.clientRequestId === input.clientRequestId) {
      return prev;
    }
    const now = new Date().toISOString();
    const record: ReplyRecord = {
      ...input,
      id: prev?.id ?? crypto.randomUUID(),
      createdAt: prev?.createdAt ?? now,
      updatedAt: now,
    };
    await upstashCommand(this.cfg, [
      "HSET",
      RSVP_HASH_KEY,
      input.nameHash,
      JSON.stringify(record),
    ]);
    return record;
  }
}

export class UpstashBlessingStore implements BlessingStore {
  public readonly kind = "remote" as const;

  constructor(private readonly cfg: UpstashConfig) {}

  public async getPublic(limit: number): Promise<{ count: number; lamps: PublicBlessingLamp[] }> {
    const [countRaw, listRaw] = await Promise.all([
      upstashCommand<string | number | null>(this.cfg, ["GET", BLESSING_COUNT_KEY]),
      upstashCommand<string[]>(this.cfg, ["LRANGE", BLESSING_LAMPS_KEY, 0, limit + 20]),
    ]);
    const count = Number(countRaw ?? 0);
    const lamps: PublicBlessingLamp[] = [];
    for (const item of listRaw ?? []) {
      const parsed = JSON.parse(item) as StoredBlessingLamp;
      if (!parsed.hidden) {
        lamps.push({
          id: parsed.id,
          text: parsed.text,
          ...(parsed.name ? { name: parsed.name } : {}),
          createdAt: parsed.createdAt,
        });
      }
      if (lamps.length >= limit) break;
    }
    return { count, lamps };
  }

  public async incrementPetals(n: number): Promise<{ count: number }> {
    const count = await upstashCommand<number>(this.cfg, [
      "INCRBY",
      BLESSING_COUNT_KEY,
      n,
    ]);
    return { count: Number(count) };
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
    const stored: StoredBlessingLamp = {
      ...created,
      clientRequestId: lamp.clientRequestId,
      hidden: false,
    };
    await upstashCommand(this.cfg, ["LPUSH", BLESSING_LAMPS_KEY, JSON.stringify(stored)]);
    const count = await upstashCommand<number>(this.cfg, ["INCR", BLESSING_COUNT_KEY]);
    return { count: Number(count), lamp: created };
  }

  public async hideLamp(id: string): Promise<boolean> {
    const listRaw = await upstashCommand<string[]>(this.cfg, [
      "LRANGE",
      BLESSING_LAMPS_KEY,
      0,
      200,
    ]);
    for (let i = 0; i < (listRaw?.length ?? 0); i++) {
      const parsed = JSON.parse(listRaw[i]!) as StoredBlessingLamp;
      if (parsed.id === id) {
        parsed.hidden = true;
        await upstashCommand(this.cfg, [
          "LSET",
          BLESSING_LAMPS_KEY,
          i,
          JSON.stringify(parsed),
        ]);
        return true;
      }
    }
    return false;
  }
}
