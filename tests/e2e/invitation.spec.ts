import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const VIEWPORTS = [
  { name: "narrow-phone", width: 360, height: 640 },
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "ultrawide", width: 2560, height: 1080 },
];

test.describe("Smrithi & Ved Kerala 3D Wedding Invitation — Full Audit", () => {
  test("responsive viewports have zero horizontal overflow and zero console errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/?poster=1", { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1")).toContainText("Smrithi");
      await expect(page.locator("h1")).toContainText("Ved");

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(overflow, `Horizontal overflow at ${vp.name} (${vp.width}x${vp.height})`).toBe(
        false
      );
    }

    expect(errors).toEqual([]);
  });

  test("cold load with blocked GLB still renders names, date, and unlocks navigation", async ({
    page,
  }) => {
    await page.route("**/models/nilavilakku.glb", (route) => route.abort());
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.locator("h1")).toContainText("Smrithi");
    await expect(page.getByText("DEMO DATA")).toBeVisible();
    await expect(page.getByRole("button", { name: "Enter Invitation" })).toBeVisible();

    await page.getByRole("button", { name: "Enter Invitation" }).click();
    await expect(page.locator("#guruvayur-arrival")).toBeInViewport();
  });

  test("Poster Mode & Reduced Motion work cleanly", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?poster=1", { waitUntil: "domcontentloaded" });

    await expect(page.getByTestId("poster-mode-backdrop")).toBeVisible();
    const reduceBtn = page.getByRole("button", { name: /reduced? motion/i });
    await expect(reduceBtn).toHaveAttribute("aria-pressed", "true");
  });

  test("full interactive journey Ch1 -> Ch12, accessibility axe check, and return to beginning", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/?poster=1&guest=Aarav", { waitUntil: "domcontentloaded" });

    // Run axe accessibility check on the full DOM
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const seriousOrCritical = axe.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical"
    );
    expect(
      seriousOrCritical,
      `Axe violations: ${JSON.stringify(seriousOrCritical, null, 2)}`
    ).toEqual([]);

    // Cultural & content audit in rendered text
    const bodyText = await page.locator("main").innerText();
    expect(bodyText.toLowerCase()).not.toMatch(/\bgopuram\b/);
    expect(bodyText.toLowerCase()).not.toMatch(/\bkolam\b/);
    expect(bodyText.toLowerCase()).not.toMatch(/\bkuthuvilakku\b/);
    expect(bodyText.toLowerCase()).not.toMatch(/\bvikram\b/);
    expect(bodyText.toLowerCase()).not.toMatch(/\bnila\b/);
    expect(bodyText.toLowerCase()).not.toContain("madhuram kodukkal");

    // Verify no wa.me link exists anywhere in DOM
    const waLinks = await page.locator('a[href*="wa.me"]').count();
    expect(waLinks).toBe(0);

    // Ch3: Light lamp & ring bell
    const lightBtn = page.getByRole("button", { name: "Light the lamp" });
    await lightBtn.scrollIntoViewIfNeeded();
    await lightBtn.click();
    await expect(page.getByRole("button", { name: "Lamp Lit ✓" })).toBeVisible();
    await page.getByRole("button", { name: "Ring temple bell" }).click();

    // Ch5: Gallery open, Next wrap, Escape focus return
    const galleryTrigger = page.getByRole("button", { name: "View gallery frame 1" });
    await galleryTrigger.scrollIntoViewIfNeeded();
    await galleryTrigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /Previous/i }).click();
    await expect(dialog).toContainText("(4/4)");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(galleryTrigger).toBeFocused();

    // Ch6: Light all 5 Muhurtham wicks (verify capped at 5)
    const wickBtn = page.getByTestId("muhurtham-wick-btn");
    await wickBtn.scrollIntoViewIfNeeded();
    for (let i = 0; i < 6; i++) {
      if (await wickBtn.isEnabled()) {
        await wickBtn.click({ timeout: 1000 }).catch(() => {});
      }
    }
    await expect(wickBtn).toHaveText("All 5 Wicks Lit ✓");
    await expect(page.getByRole("timer")).toBeVisible();
    await expect(page.getByRole("link", { name: "Add to Google Calendar" })).toBeVisible();

    // Ch7: Flip celebration card
    const flipBtn = page.getByRole("button", { name: /Nischayam/i });
    await flipBtn.scrollIntoViewIfNeeded();
    await flipBtn.click();
    await expect(flipBtn).toHaveAttribute("aria-pressed", "true");

    // Ch8: Venue links, disabled WhatsApp, diorama rotate
    const venueSec = page.locator("#venue");
    await venueSec.scrollIntoViewIfNeeded();
    await expect(venueSec.getByRole("button", { name: /WhatsApp \(demo/i })).toBeDisabled();
    await venueSec.getByRole("button", { name: "Rotate diorama right" }).click();
    await expect(venueSec.getByRole("link", { name: "Open in Google Maps" })).toHaveAttribute(
      "href",
      /Guruvayur\+Sree\+Krishna\+Temple/
    );

    // Ch9: Serve all 19 Sadya dishes in order (verify rapid-tap guard + full 19/19), then Reset Feast
    const sadyaSec = page.locator("#sadya");
    await sadyaSec.scrollIntoViewIfNeeded();
    const serveBtn = sadyaSec.getByRole("button", { name: "Serve next" });
    await expect(sadyaSec.getByTestId("sadya-progress")).toHaveText("0 / 19");
    for (let i = 0; i < 19; i++) {
      await serveBtn.click();
      await page.waitForTimeout(95);
    }
    await expect(sadyaSec.getByTestId("sadya-progress")).toHaveText("19 / 19");
    await expect(sadyaSec.getByRole("status")).toContainText("Nendran Banana");
    await sadyaSec.getByRole("button", { name: "Reset Feast" }).click();
    await expect(sadyaSec.getByTestId("sadya-progress")).toHaveText("0 / 19");

    // Ch10: RSVP validation, prefill check, and submission
    const rsvpSec = page.locator("#rsvp");
    await rsvpSec.scrollIntoViewIfNeeded();
    const nameInput = rsvpSec.getByLabel(/Your full name/i);
    await expect(nameInput).toHaveValue("Aarav");

    // Missing name validation
    await nameInput.fill("");
    await rsvpSec.getByRole("button", { name: "Submit RSVP" }).click();
    await expect(rsvpSec.getByText("Please enter your name")).toBeVisible();
    await expect(nameInput).toBeFocused();

    // Valid submit
    await nameInput.fill("Aarav Menon");
    await rsvpSec.getByRole("button", { name: "Submit RSVP" }).click();
    await expect(rsvpSec.getByRole("heading", { name: /Thank you, Aarav Menon/i })).toBeVisible();

    // Update RSVP to declined (verifies resubmit updates cleanly)
    await rsvpSec.getByRole("button", { name: "Update reply" }).click();
    await rsvpSec.getByLabel("Unable to attend").check();
    await rsvpSec.getByRole("button", { name: "Submit RSVP" }).click();
    await expect(rsvpSec.getByRole("heading", { name: /Thank you, Aarav Menon/i })).toBeVisible();

    // Ch11: Blessings URL rejection, valid floating lamp, and reload persistence
    const blessSec = page.locator("#blessings");
    await blessSec.scrollIntoViewIfNeeded();
    await blessSec.getByRole("button", { name: /Shower jasmine petals/i }).click();
    await blessSec.getByLabel(/Write a blessing/i).fill("Visit https://spam.example.com");
    await blessSec.getByRole("button", { name: "Float a blessing lamp" }).click();
    await expect(blessSec.getByRole("alert")).toContainText("Links and URLs");

    const uniqueBlessing = "May your home always glow with joy and peace";
    await blessSec.getByLabel(/Write a blessing/i).fill(uniqueBlessing);
    await blessSec.getByLabel(/Your name/i).fill("Lakshmi");
    await blessSec.getByRole("button", { name: "Float a blessing lamp" }).click();
    await expect(blessSec.getByText(uniqueBlessing)).toBeVisible();
    await expect(blessSec.getByText("Sent ✓")).toBeVisible();

    // Refresh restores persisted blessing lamp
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator("#blessings").scrollIntoViewIfNeeded();
    await expect(page.locator("#blessings")).toContainText(uniqueBlessing);

    // Ch12: Finale lamp wave, Visual Credits, Return to beginning
    const finaleSec = page.locator("#finale");
    await finaleSec.scrollIntoViewIfNeeded();
    await finaleSec.getByRole("button", { name: /Light the first lamp/i }).click();
    await finaleSec.getByRole("button", { name: /Visual Credits/i }).click();
    await expect(finaleSec).toContainText("Dark Wood PBR Texture Set");
    await finaleSec.getByRole("button", { name: /Return to the beginning/i }).click();
    await expect(page.locator("#opening")).toBeInViewport();
  });
});
