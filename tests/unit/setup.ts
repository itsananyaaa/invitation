import { afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";

afterEach(() => {
  // Keep test runs clean
});

export function cleanupTestDataDir() {
  const dir = path.join(process.cwd(), ".data");
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
