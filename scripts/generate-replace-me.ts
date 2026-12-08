import fs from "node:fs";
import path from "node:path";
import { weddingConfig } from "../src/config/wedding.config";
import { isDemoWrapped } from "../src/config/wedding.schema";

interface ReplaceItem {
  path: string;
  sampleValue: string;
  whereAppears: string;
  owner: string;
}

function describeUsage(configPath: string): string {
  if (configPath.startsWith("families.")) return "Chapter 4 (Heritage Hall kasavu family scrolls)";
  if (configPath.startsWith("schedule.muhurtham"))
    return "Chapter 1 (Opening), Chapter 6 (Muhurtham medallions, countdown, calendar), Chapter 7 (Events)";
  if (configPath.startsWith("venue.celebrationVenue"))
    return "Chapter 7 (Celebration cards back) & Chapter 8 (Venue card)";
  if (configPath.startsWith("contact.")) return "Chapter 8 (Venue Call & WhatsApp buttons)";
  if (configPath.startsWith("events")) return "Chapter 7 (Wedding Celebrations cards)";
  if (configPath.startsWith("story")) return "Chapter 5 (Our Story timeline & gallery)";
  if (configPath.includes("ml")) return "All chapters with Malayalam subtitles";
  return "Configured across invitation chapters";
}

function walk(obj: unknown, currentPath: string, items: ReplaceItem[]) {
  if (isDemoWrapped(obj)) {
    items.push({
      path: obj.location || currentPath,
      sampleValue: String(obj.value),
      whereAppears: describeUsage(currentPath),
      owner: obj.owner,
    });
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, idx) => walk(v, `${currentPath}[${idx}]`, items));
    return;
  }
  if (typeof obj === "object" && obj !== null) {
    const rec = obj as Record<string, unknown>;
    if ("verified" in rec && rec.verified === false && "text" in rec) {
      items.push({
        path: currentPath,
        sampleValue: `${String(rec.text)} (verified: false)`,
        whereAppears: describeUsage(currentPath),
        owner: "Native Malayalam Reader / Families",
      });
    }
    if (rec.isPlaceholder === true && "alt" in rec) {
      items.push({
        path: currentPath,
        sampleValue: String(rec.caption ?? rec.alt),
        whereAppears: describeUsage(currentPath),
        owner: "Couple",
      });
    }
    for (const [k, v] of Object.entries(rec)) {
      walk(v, currentPath ? `${currentPath}.${k}` : k, items);
    }
  }
}

function main() {
  const items: ReplaceItem[] = [];
  walk(weddingConfig, "", items);

  if (!weddingConfig.contact.whatsapp.verified) {
    items.push({
      path: "wedding.config.ts -> contact.whatsapp",
      sampleValue: "null (disabled demo)",
      whereAppears: "Chapter 8 (Venue WhatsApp action)",
      owner: "Family Coordinator",
    });
  }

  const lines = [
    "# Replace-Me Checklist (Demo & Placeholder Inventory)",
    "",
    `Current mode: \`${weddingConfig.schedule.mode}\`  `,
    `Generated: ${new Date().toISOString().slice(0, 10)}  `,
    "",
    "Run `npm run check:live` before deploying with `schedule.mode = \"live\"`. Every item below must be confirmed or unwrapped before launch.",
    "",
    "| Config Path | Current Demo / Placeholder | Where It Appears | Must Supply / Verify |",
    "|---|---|---|---|",
    ...items.map(
      (i) =>
        `| \`${i.path}\` | ${i.sampleValue.replace(/\|/g, "\\|").slice(0, 72)} | ${i.whereAppears} | ${i.owner} |`
    ),
    "",
  ];

  const outPath = path.join(process.cwd(), "docs", "REPLACE-ME.md");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, lines.join("\n"), "utf8");
  console.log(`Generated ${outPath} with ${items.length} items.`);
}

main();
