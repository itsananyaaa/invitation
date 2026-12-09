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
    await expect(page.locator("#opening").getByText("at", { exact: true })).toBeVisible();
    await expect(page.locator("#opening").getByText("Guruvayur, Kerala", { exact: true })).toBeVisible();
    await expect(page.locator("#opening").getByText("Sunday, 7 February 2027")).toBeVisible();
    await expect(page.getByRole("button", { name: /Sitar & Flute/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await expect(page.getByText(/DEMO DATE|DEMO DATA/i)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Enter Invitation" })).toBeVisible();

    await page.getByRole("button", { name: "Enter Invitation" }).click();
    await expect(page.locator("#guruvayur-arrival")).toBeInViewport();
  });

  test("Poster Mode & Reduced Motion work cleanly", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?poster=1", { waitUntil: "domcontentloaded" });

    await expect(page.getByTestId("poster-mode-backdrop")).toBeVisible();
    await expect(page.getByRole("button", { name: /motion/i })).toHaveCount(0);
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

    // Ch3: Light & toggle off lamp, and ring bell
    const lightBtn = page.getByRole("button", { name: "Light the lamp" });
    await lightBtn.scrollIntoViewIfNeeded();
    await lightBtn.click();
    const litBtn = page.getByRole("button", { name: "Lamp Lit · Turn Off" });
    await expect(litBtn).toBeVisible();
    await litBtn.click();
    await expect(page.getByRole("button", { name: "Light the lamp" })).toBeVisible();
    await page.getByRole("button", { name: "Ring temple bell" }).click();

    // Ch5: 7 expanded Story cards (no "View gallery frame" buttons), modal wrap & Escape focus return
    const storyTrigger = page.getByRole("button", { name: "Inspect First Coffee in Fort Kochi" });
    await storyTrigger.scrollIntoViewIfNeeded();
    await storyTrigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /Previous/i }).click();
    await expect(dialog).toContainText("(7/7)");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(storyTrigger).toBeFocused();

    // Ch6: Light all 5 Muhurtham wicks and verify reset button toggles cleanly
    const wickBtn = page.getByTestId("muhurtham-wick-btn");
    await wickBtn.scrollIntoViewIfNeeded();
    for (let i = 0; i < 8; i++) {
      const txt = (await wickBtn.textContent()) ?? "";
      if (txt.includes("All 5 Wicks Lit")) break;
      await wickBtn.click();
      await page.waitForTimeout(40);
    }
    await expect(wickBtn).toHaveText("All 5 Wicks Lit · Reset");
    await expect(page.getByRole("timer")).toBeVisible();
    await expect(page.getByRole("link", { name: "Add to Google Calendar" })).toBeVisible();
    await wickBtn.click();
    await expect(wickBtn).toHaveText("Light next wick (0/5)");

    // Ch7: Flip celebration card — verify rituals shown and no Palette Swatches
    const flipBtn = page.locator("#celebrations").getByRole("button", { name: /Nischayam/i });
    await flipBtn.scrollIntoViewIfNeeded();
    await flipBtn.click();
    await expect(flipBtn).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#celebrations")).not.toContainText("Palette Swatches");
    await expect(flipBtn).toContainText("Sacred Highlights");

    // Ch8: Venue links, disabled concierge button, and clean diorama view (no drag toolbar)
    const venueSec = page.locator("#venue");
    await venueSec.scrollIntoViewIfNeeded();
    await expect(venueSec.getByRole("button", { name: "Family Desk" })).toBeDisabled();
    await expect(venueSec.getByRole("button", { name: "Rotate diorama right" })).toHaveCount(0);
    await expect(venueSec.getByRole("link", { name: "Open in Google Maps" })).toHaveAttribute(
      "href",
      /Guruvayur\+Sree\+Krishna\+Temple/
    );

    // Ch9: Unobstructed Kerala Sadya editorial view (zero obstructing control boxes)
    const sadyaSec = page.locator("#sadya");
    await sadyaSec.scrollIntoViewIfNeeded();
    await expect(sadyaSec.getByRole("heading", { name: /The Kalyana Sadya/i })).toBeVisible();
    await expect(sadyaSec.getByRole("button", { name: "Serve next" })).toHaveCount(0);

    // Ch10: Vintage Scroll RSVP validation, prefill check, and zero privacy note clutter
    const rsvpSec = page.locator("#rsvp");
    await rsvpSec.scrollIntoViewIfNeeded();
    await expect(rsvpSec.getByText(/Privacy note:/i)).toHaveCount(0);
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

    // Ch12: Finale lamp wave, clean closure (zero Visual Credits clutter), Return to beginning
    const finaleSec = page.locator("#finale");
    await finaleSec.scrollIntoViewIfNeeded();
    await finaleSec.getByRole("button", { name: /Light the first lamp/i }).click();
    await expect(finaleSec.getByText(/Visual Credits & Disclaimers/i)).toHaveCount(0);
    await finaleSec.getByRole("button", { name: /Return to the beginning/i }).click();
    await expect(page.locator("#opening")).toBeInViewport();
  });
});
