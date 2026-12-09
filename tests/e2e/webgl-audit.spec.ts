import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const SCRATCH_DIR =
  "/Users/ananyabiju/.gemini/antigravity/brain/1db496f0-e93b-4d6e-9a88-9e972ffc1ec9/scratch/audit-shots";

test.describe("WebGL 3D Journey, Memory Plateau & Visual Verification", () => {
  test("renders live WebGL canvas across 12 chapters, 3 loops plateau GPU resources, and captures screenshots", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    fs.mkdirSync(SCRATCH_DIR, { recursive: true });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/?debug=1", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);

    await expect(page.locator("canvas[data-engine]")).toBeVisible();
    await expect(page.getByTestId("scroll-video-stage")).toBeVisible();
    await expect(page.getByLabel("Renderer debug telemetry")).toBeVisible();

    const scrollToSlug = async (slug: string, block: ScrollLogicalPosition = "end") => {
      await page.evaluate(
        ([sel, blk]) => {
          document.querySelector(sel!)?.scrollIntoView({
            behavior: "instant" as ScrollBehavior,
            block: blk as ScrollLogicalPosition,
          });
        },
        [slug, block]
      );
    };

    // Capture Ch1 & Ch2 screenshots on desktop (1440x900)
    await page.screenshot({ path: path.join(SCRATCH_DIR, "desktop-ch01-opening.png") });
    await scrollToSlug("#guruvayur-arrival", "end");
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(SCRATCH_DIR, "desktop-ch02-arrival.png") });

    const slugOrder = [
      "#opening",
      "#guruvayur-arrival",
      "#sacred-threshold",
      "#heritage-hall",
      "#our-story",
      "#muhurtham",
      "#celebrations",
      "#venue",
      "#sadya",
      "#rsvp",
      "#blessings",
      "#finale",
    ];

    const loopStats: Array<{ geo: number; tex: number }> = [];
    for (let loop = 0; loop < 3; loop++) {
      for (const slug of slugOrder) {
        await scrollToSlug(slug, "end");
        await page.waitForTimeout(160);
        if (
          loop === 0 &&
          (slug === "#sacred-threshold" ||
            slug === "#celebrations" ||
            slug === "#sadya" ||
            slug === "#rsvp" ||
            slug === "#finale" ||
            slug === "#muhurtham")
        ) {
          if (slug === "#celebrations") {
            await page.locator("#celebrations").getByRole("button", { name: /Nischayam/i }).click();
            await page.locator("#celebrations").getByRole("button", { name: /Muhurtham/i }).click();
            await page.waitForTimeout(550);
          }
          if (slug === "#sadya") {
            await page.waitForTimeout(250);
          }
          await page.waitForTimeout(450);
          await page.screenshot({
            path: path.join(SCRATCH_DIR, `desktop-${slug.slice(1)}.png`),
          });
        }
      }
      for (let i = slugOrder.length - 2; i >= 0; i--) {
        await scrollToSlug(slugOrder[i]!, "start");
        await page.waitForTimeout(90);
      }
      // Allow world retention window and React/R3F disposal to settle identically each loop
      await page.waitForTimeout(550);

      // Verify ScrollVideoStage stays mounted & visible after reverse-scrolling back from Ch 12 -> Ch 1
      const videoStageVisibleAfterReverse = await page.evaluate(() => {
        const el = document.querySelector('[data-testid="scroll-video-stage"]') as HTMLCanvasElement | null;
        if (!el) return false;
        const opacity = window.getComputedStyle(el).opacity;
        const ctx = el.getContext("2d");
        const px = ctx?.getImageData(Math.floor(el.width / 2), Math.floor(el.height / 2), 1, 1).data;
        return opacity === "1" && (px?.[3] ?? 0) > 200;
      });
      expect(videoStageVisibleAfterReverse).toBe(true);
      if (loop === 0) {
        await page.screenshot({ path: path.join(SCRATCH_DIR, "desktop-reverse-opening.png") });
      }

      const telemetry = await page.getByLabel("Renderer debug telemetry").innerText();
      const geoMatch = telemetry.match(/geo:\s*(\d+)/);
      const texMatch = telemetry.match(/tex:\s*(\d+)/);
      loopStats.push({
        geo: Number(geoMatch?.[1] ?? 0),
        tex: Number(texMatch?.[1] ?? 0),
      });
    }

    expect(loopStats[2]!.geo).toBeLessThanOrEqual(loopStats[1]!.geo + 2);
    expect(loopStats[2]!.tex).toBeLessThanOrEqual(loopStats[1]!.tex + 2);

    // Capture responsive screenshots at 390x844, 768x1024, 2560x1080
    for (const [label, w, h] of [
      ["phone-390x844", 390, 844],
      ["tablet-768x1024", 768, 1024],
      ["ultrawide-2560x1080", 2560, 1080],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await scrollToSlug("#opening", "start");
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(SCRATCH_DIR, `${label}-ch01.png`) });
      await scrollToSlug("#guruvayur-arrival", "end");
      await page.waitForTimeout(450);
      await page.screenshot({ path: path.join(SCRATCH_DIR, `${label}-ch02.png`) });
    }

    expect(errors).toEqual([]);
  });
});
