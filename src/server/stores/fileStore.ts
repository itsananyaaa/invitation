import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  BlessingsState,
  BlessingStore,
  PublicBlessingLamp,
  ReplyRecord,
  ReplyStore,
} from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const RSVPS_FILE = path.join(DATA_DIR, "rsvps.jsonl");
const BLESSINGS_FILE = path.join(DATA_DIR, "blessings.json");

function ensureWritableDataDir(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.accessSync(DATA_DIR, fs.constants.W_OK);
}

export class FileReplyStore implements ReplyStore {
  public readonly kind = "server-local" as const;

  public async listReplies(): Promise<ReplyRecord[]> {
    ensureWritableDataDir();
    if (!fs.existsSync(RSVPS_FILE)) return [];
    const lines = fs
      .readFileSync(RSVPS_FILE, "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const byNameHash = new Map<string, ReplyRecord>();
    for (const line of lines) {
      try {
        const rec = JSON.parse(line) as ReplyRecord;
        byNameHash.set(rec.nameHash, rec);
      } catch {
        // Ignore malformed trailing line
      }
    }
    return Array.from(byNameHash.values());
  }

  public async upsertReply(
    input: Omit<ReplyRecord, "id" | "createdAt" | "updatedAt">
  ): Promise<ReplyRecord> {
    ensureWritableDataDir();
    const existing = await this.listReplies();
    const foundByReq = existing.find((r) => r.clientRequestId === input.clientRequestId);
    if (foundByReq) return foundByReq;

    const prev = existing.find((r) => r.nameHash === input.nameHash);
    const now = new Date().toISOString();

    const record: ReplyRecord = {
      ...input,
      id: prev?.id ?? crypto.randomUUID(),
      createdAt: prev?.createdAt ?? now,
      updatedAt: now,
    };

    const next = existing.filter((r) => r.nameHash !== input.nameHash);
    next.push(record);
    fs.writeFileSync(
      RSVPS_FILE,
      next.map((r) => JSON.stringify(r)).join("\n") + "\n",
      "utf8"
    );
    return record;
  }
}

export class FileBlessingStore implements BlessingStore {
  public readonly kind = "server-local" as const;

  private readState(): BlessingsState {
    ensureWritableDataDir();
    if (!fs.existsSync(BLESSINGS_FILE)) {
      return { count: 0, lamps: [] };
    }
    try {
      const raw = JSON.parse(fs.readFileSync(BLESSINGS_FILE, "utf8")) as BlessingsState;
      return {
        count: typeof raw.count === "number" ? raw.count : 0,
        lamps: Array.isArray(raw.lamps) ? raw.lamps : [],
      };
    } catch {
      return { count: 0, lamps: [] };
    }
  }

  private writeState(state: BlessingsState): void {
    ensureWritableDataDir();
    fs.writeFileSync(BLESSINGS_FILE, JSON.stringify(state, null, 2), "utf8");
  }

  public async getPublic(limit: number): Promise<{ count: number; lamps: PublicBlessingLamp[] }> {
    const state = this.readState();
    const visible = state.lamps
      .filter((l) => !l.hidden)
      .slice(-limit)
      .reverse()
      .map(({ id, text, name, createdAt }) => ({
        id,
        text,
        ...(name ? { name } : {}),
        createdAt,
      }));
    return { count: state.count, lamps: visible };
  }

  public async incrementPetals(n: number): Promise<{ count: number }> {
    const state = this.readState();
    state.count += n;
    this.writeState(state);
    return { count: state.count };
  }

  public async addLamp(lamp: {
    text: string;
    name?: string;
    clientRequestId: string;
  }): Promise<{ count: number; lamp: PublicBlessingLamp }> {
    const state = this.readState();
    const existing = state.lamps.find((l) => l.clientRequestId === lamp.clientRequestId);
    if (existing) {
      return {
        count: state.count,
        lamp: {
          id: existing.id,
          text: existing.text,
          ...(existing.name ? { name: existing.name } : {}),
          createdAt: existing.createdAt,
        },
      };
    }
    const created: PublicBlessingLamp = {
      id: crypto.randomUUID(),
      text: lamp.text,
      ...(lamp.name ? { name: lamp.name } : {}),
      createdAt: new Date().toISOString(),
    };
    state.lamps.push({ ...created, clientRequestId: lamp.clientRequestId, hidden: false });
    state.count += 1;
    this.writeState(state);
    return { count: state.count, lamp: created };
  }

  public async hideLamp(id: string): Promise<boolean> {
    const state = this.readState();
    const target = state.lamps.find((l) => l.id === id);
    if (!target) return false;
    target.hidden = true;
    this.writeState(state);
    return true;
  }
}
