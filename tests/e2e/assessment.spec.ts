import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("explains purpose, organisational benefits and process on the demo overview", async ({ page }) => {
  await page.goto("/demo");
  await expect(page.getByRole("heading", { name: "Event Classification, Investigation & Reporting" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Benefits for the organisation" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "How GRADE works" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start assessment", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore scenarios" })).toBeVisible();
});

test("completes a scenario anonymously, re-grades, exports and resets locally", async ({ page, browser }) => {
  const requests: string[] = [];
  page.on("request", request => requests.push(request.url() + (request.postData() ?? "")));
  await page.goto("/scenarios");
  await expect(page.getByText("Bundled demo content")).toBeVisible();
  await page.getByRole("article").filter({ hasText: "Serious workplace injury" }).getByRole("button", { name: "Use scenario" }).click();
  await expect(page.getByLabel("Event scenario")).toHaveValue("S02");
  await expect(page.getByRole("complementary", { name: "Live assessment summary" }).getByText("Workplace safety")).toBeVisible();
  await page.getByRole("textbox", { name: "Known facts", exact: true }).fill("Fictional browser-only example GradePrivacyProbe");
  for (const title of ["Consequences", "Thresholds", "Grade", "Seen before?", "Who must know?", "Investigation", "Re-grade"]) {
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    if (title === "Seen before?") {
      await expect(page.getByRole("button", { name: "Dictation for Explain relevance and implications" })).toBeVisible();
      await page.getByRole("textbox", { name: "Explain relevance and implications", exact: true }).fill("Compare fictional corrective actions.");
    }
    if (title === "Who must know?") {
      await page.getByLabel("Workplace safety review status").selectOption("acknowledged");
    }
    if (title === "Investigation") {
      await page.getByRole("radio", { name: /Full causal analysis/ }).check();
      await page.getByLabel("Investigation lead", { exact: true }).selectOption("Independent investigator");
      await page.getByLabel("Independent recovery lead", { exact: true }).selectOption("Recovery lead");
    }
  }
  await page.getByRole("button", { name: "Complete assessment" }).click();
  await expect(page.getByRole("heading", { name: "G4 · Major" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Leadership brief" })).toBeVisible();

  const secondContext = await browser.newContext();
  const secondPage = await secondContext.newPage();
  await secondPage.goto(new URL("/assessment", page.url()).href);
  await expect(secondPage.getByLabel("Event scenario")).toHaveValue("");
  await secondContext.close();

  await page.getByRole("button", { name: "Revise assessment" }).click();
  const stepper = page.getByRole("navigation", { name: "Assessment stages" });
  await stepper.getByRole("button", { name: "Consequences" }).click();
  await page.getByLabel("Personnel actual", { exact: true }).selectOption("1");
  await page.getByLabel("Personnel potential", { exact: true }).selectOption("2");
  await stepper.getByRole("button", { name: "Re-grade" }).click();
  await expect(page.getByText("Calculated · G4 · Major → G2 · Minor")).toBeVisible();
  await page.getByRole("textbox", { name: "New facts", exact: true }).fill("Fictional evidence was rechecked.");
  await page.getByRole("textbox", { name: "Review reason", exact: true }).fill("Revised evidence");
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Review reason", exact: true })).toHaveValue("Revised evidence");
  await page.getByRole("button", { name: "Complete assessment" }).click();
  await expect(page.getByRole("heading", { name: "G2 · Minor" })).toBeVisible();
  await expect(page.getByText(/Acknowledged at/)).toBeVisible();
  await expect(page.getByText(/Review retained action/).first()).toBeVisible();

  for (const [label, filename] of [
    ["Markdown", "GRADE-leadership-brief.md"], ["JSON", "GRADE-assessment.json"], ["Review handover", "GRADE-review-handover.json"]
  ]) {
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: label, exact: true }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(filename);
    const body = await readFile(await download.path(), "utf8");
    expect(body).toContain("Demo workspace — sample data only. For live events and regulatory reporting, follow approved arrangements.");
    expect(body).toContain("Compare fictional corrective actions.");
    if (label === "JSON") {
      const data = JSON.parse(body);
      expect(data.revisions.map((revision: { resultSnapshot: { calculated: number } }) => revision.resultSnapshot.calculated)).toEqual([4, 2]);
    }
  }
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("heading", { name: "Leadership brief" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Print brief" })).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  expect(requests.every(request => !request.includes("GradePrivacyProbe"))).toBe(true);
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "Reset assessment" }).click();
  await expect(page.getByLabel("Event scenario")).toHaveValue("");
  await expect(page.getByText("Assessment reset.")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("grade-assessment-v1"))).toBeNull();
});

test("keeps the wizard usable at 375px and supports keyboard navigation", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/assessment");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Event scenario")).toBeVisible();
  const next = page.getByRole("button", { name: "Next", exact: true });
  await next.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Consequences", exact: true })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test("recovers when stored data fails validation", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("grade-assessment-v1", "invalid-json"));
  await page.goto("/assessment");
  await expect(page.getByRole("alert").filter({ hasText: "The saved assessment could not be loaded" })).toBeVisible();
  await expect(page.getByLabel("Event scenario")).toHaveValue("");
});
