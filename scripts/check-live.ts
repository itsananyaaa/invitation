import { weddingConfig } from "../src/config/wedding.config";
import { isDemoWrapped } from "../src/config/wedding.schema";

interface Finding {
  path: string;
  reason: string;
  owner: string;
}

function collectDemoFindings(obj: unknown, currentPath: string, out: Finding[]) {
  if (isDemoWrapped(obj)) {
    out.push({
      path: currentPath,
      reason: "Wrapped with demo()",
      owner: obj.owner,
    });
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => collectDemoFindings(item, `${currentPath}[${idx}]`, out));
    return;
  }
  if (typeof obj === "object" && obj !== null) {
    for (const [k, v] of Object.entries(obj)) {
      if (k === "isPlaceholder" && v === true) {
        out.push({
          path: currentPath,
          reason: "isPlaceholder is true",
          owner: "Couple / Families",
        });
      }
      if (k === "isSample" && v === true) {
        out.push({
          path: currentPath,
          reason: "isSample is true",
          owner: "Couple",
        });
      }
      collectDemoFindings(v, currentPath ? `${currentPath}.${k}` : k, out);
    }
  }
}

function main() {
  const findings: Finding[] = [];
  collectDemoFindings(weddingConfig, "", findings);

  if (weddingConfig.schedule.muhurtham.demo) {
    findings.push({
      path: "schedule.muhurtham.demo",
      reason: "muhurtham.demo flag is true",
      owner: "Couple & Astrologer",
    });
  }
  if (!weddingConfig.contact.whatsapp.verified && weddingConfig.contact.whatsapp.number) {
    findings.push({
      path: "contact.whatsapp",
      reason: "WhatsApp number present without verified=true",
      owner: "Family Coordinator",
    });
  }

  if (weddingConfig.schedule.mode === "live") {
    if (findings.length > 0) {
      console.error(
        `check:live FAILED: schedule.mode is "live" but ${findings.length} demo/placeholder item(s) remain:\n` +
          findings.map((f) => ` - ${f.path} (${f.reason}, owner: ${f.owner})`).join("\n")
      );
      process.exit(1);
    }
    console.log("check:live PASSED: zero demo or placeholder items remain.");
  } else {
    console.log(
      `check:live OK (demo mode active): ${findings.length} demo/placeholder item(s) tracked for replacement.`
    );
  }
}

main();
