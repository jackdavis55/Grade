import { expect, test } from "@playwright/test";
import { enterpriseContactHref, evidence } from "../../lib/content/enterprise";

test("navigates from the executive landing to deployment, training, evidence and enquiries", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("GRADE | Nuclear Event Management & Leadership Assurance");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("When an event occurs, every leadership decision matters.");
  await expect(page.locator("#why-grade article")).toHaveCount(6);
  await page.getByRole("link", { name: "Enterprise solutions", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("GRADE enterprise solutions");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await nav.getByRole("link", { name: "Deployment" }).click();
  await expect(page).toHaveURL(/enterprise#deployment$/);
  await expect(page.getByRole("heading", { name: "GRADE Enterprise", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "GRADE Cloud" })).toBeVisible();
  await nav.getByRole("link", { name: "Training" }).click();
  await expect(page).toHaveURL(/enterprise#training$/);
  await expect(page.getByRole("heading", { name: "Train-the-trainer delivery" })).toBeVisible();
  await page.getByRole("link", { name: "Evidence and guidance" }).click();
  await expect(page).toHaveURL(/enterprise#evidence$/);
  for (const { short, url } of Object.values(evidence)) {
    await expect(page.getByRole("link", { name: `Read ${short}`, exact: true })).toHaveAttribute("href", url);
  }
  await nav.getByRole("link", { name: "Why GRADE" }).click();
  await expect(page).toHaveURL(/\/#why-grade$/);
  await page.getByRole("link", { name: "IAEA SSG-75", exact: true }).click();
  await expect(page).toHaveURL(/enterprise#evidence-training$/);
  await page.getByRole("link", { name: "Enterprise enquiries" }).click();
  await expect(page).toHaveURL(/enterprise#enquiries$/);
  const contact = enterpriseContactHref(process.env.NEXT_PUBLIC_GRADE_CONTACT_EMAIL);
  const enquiry = page.locator("#enquiries");
  if (contact) {
    await expect(enquiry.getByRole("link", { name: "Discuss enterprise implementation" })).toHaveAttribute("href", contact);
    await expect(enquiry.getByText("Please keep enquiries general", { exact: false })).toBeVisible();
  } else {
    await expect(enquiry.getByText("Enterprise contact details are pending.")).toBeVisible();
    await expect(enquiry.locator('a[href^="mailto:"]')).toHaveCount(0);
  }
});

test("keeps both executive routes usable at 320px with keyboard and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/", "/enterprise"]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
    await expect(page.getByRole("main")).toBeFocused();
    const demo = page.getByRole("link", { name: "Explore the free demo", exact: true }).first();
    await demo.focus();
    await expect(demo).toHaveCSS("outline-style", "solid");
    await expect(demo).toHaveCSS("transition-duration", "0s");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/demo$/);
  }
});

test("returns from enterprise to an anonymous assessment with its draft intact", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore the free demo", exact: true }).first().click();
  await expect(page).toHaveURL(/\/demo$/);
  await page.getByRole("link", { name: "Start assessment", exact: true }).click();
  await expect(page).toHaveURL(/\/assessment$/);
  const facts = page.getByRole("textbox", { name: "Known facts", exact: true });
  await facts.fill("Fictional retained draft");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("grade-assessment-v1"))).toContain("Fictional retained draft");
  await page.getByRole("link", { name: "Enterprise solutions", exact: true }).click();
  await expect(page).toHaveURL(/\/enterprise$/);
  await page.getByRole("link", { name: "Explore demo", exact: true }).click();
  await page.getByRole("link", { name: "Start assessment", exact: true }).click();
  await expect(facts).toHaveValue("Fictional retained draft");
});
