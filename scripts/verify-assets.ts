import fs from "node:fs";
import path from "node:path";

interface AssetEntry {
  id: string;
  name: string;
  author: string;
  sourceUrl: string;
  licence: string;
  attribution: string;
  modified: boolean;
  usedIn: string[];
  localPath: string;
  verifiedOn: string;
  aiGenerated?: boolean;
}

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const MANIFEST_PATH = path.join(ROOT, "assets.json");

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push("/" + path.relative(PUBLIC_DIR, full).split(path.sep).join("/"));
    }
  }
  return results.sort();
}

function main() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error("ERROR: assets.json not found at", MANIFEST_PATH);
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as {
    assets?: AssetEntry[];
  };
  const assets = raw.assets ?? [];
  const errors: string[] = [];

  const forbiddenLicences = new Set([
    "UNKNOWN",
    "CC-BY-SA",
    "CC-BY-SA-2.0",
    "CC-BY-SA-3.0",
    "CC-BY-SA-4.0",
    "CC-BY-NC",
    "CC-BY-NC-4.0",
    "CC-BY-ND",
    "PERSONAL-USE",
    "EDITORIAL-ONLY",
  ]);

  const byLocalPath = new Map<string, AssetEntry>();

  for (const entry of assets) {
    if (!entry.id || !entry.name || !entry.licence || !entry.localPath) {
      errors.push(`Invalid entry missing required fields: ${JSON.stringify(entry)}`);
      continue;
    }
    const normLicence = entry.licence.toUpperCase();
    if (forbiddenLicences.has(normLicence) || normLicence.includes("UNKNOWN")) {
      errors.push(`Forbidden or unverified licence "${entry.licence}" on asset "${entry.id}"`);
    }
    const diskPath = path.join(PUBLIC_DIR, entry.localPath.replace(/^\//, ""));
    if (!fs.existsSync(diskPath)) {
      errors.push(`Missing file on disk for "${entry.id}": ${entry.localPath}`);
    }
    byLocalPath.set(entry.localPath, entry);
  }

  const publicFiles = walkFiles(PUBLIC_DIR);
  for (const rel of publicFiles) {
    if (!byLocalPath.has(rel)) {
      errors.push(`Unregistered file in /public lacking assets.json entry: ${rel}`);
    }
  }

  if (errors.length > 0) {
    console.error("verify:assets FAILED:\n" + errors.map((e) => " - " + e).join("\n"));
    process.exit(1);
  }

  console.log(
    `verify:assets PASSED (${assets.length} registered assets, ${publicFiles.length} files in /public).`
  );
}

main();
