import crypto from "node:crypto";
import { normalizeName } from "./sanitize";

export function hashNormalizedName(name: string): string {
  const salt = process.env.NAME_HASH_SALT ?? "smrithi-ved-name-salt";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${normalizeName(name)}`)
    .digest("hex")
    .slice(0, 24);
}
