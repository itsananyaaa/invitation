import fs from "node:fs";
import path from "node:path";
import { weddingConfig } from "@/config/wedding.config";
import type { BlessingStore, ReplyStore } from "./types";
import { FileBlessingStore, FileReplyStore } from "./fileStore";
import { UpstashBlessingStore, UpstashReplyStore } from "./upstashStore";
import { SupabaseBlessingStore, SupabaseReplyStore } from "./supabaseStore";

export class StorageUnavailableError extends Error {
  public readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

function canWriteLocalDisk(): boolean {
  try {
    const dataDir = path.join(process.cwd(), ".data");
    fs.mkdirSync(dataDir, { recursive: true });
    fs.accessSync(dataDir, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

export function getStores(): { replyStore: ReplyStore; blessingStore: BlessingStore } {
  if (process.env.FORCE_STORAGE_UNAVAILABLE === "true") {
    throw new StorageUnavailableError(
      "STORAGE_NOT_CONFIGURED",
      "Storage temporarily disabled."
    );
  }

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (upstashUrl && upstashToken) {
    return {
      replyStore: new UpstashReplyStore({ url: upstashUrl, token: upstashToken }),
      blessingStore: new UpstashBlessingStore({ url: upstashUrl, token: upstashToken }),
    };
  }

  const sbUrl = process.env.SUPABASE_URL;
  const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (sbUrl && sbKey) {
    return {
      replyStore: new SupabaseReplyStore({ url: sbUrl, serviceRoleKey: sbKey }),
      blessingStore: new SupabaseBlessingStore({ url: sbUrl, serviceRoleKey: sbKey }),
    };
  }

  const isDevOrTest = process.env.NODE_ENV !== "production";
  if ((isDevOrTest || weddingConfig.schedule.mode === "demo") && canWriteLocalDisk()) {
    return {
      replyStore: new FileReplyStore(),
      blessingStore: new FileBlessingStore(),
    };
  }

  throw new StorageUnavailableError(
    "STORAGE_NOT_CONFIGURED",
    "No remote storage adapter is configured."
  );
}
