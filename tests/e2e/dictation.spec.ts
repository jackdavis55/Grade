import { expect, test } from "@playwright/test";

test("dictation appends to the selected free-text field and stops on navigation", async ({ page }) => {
  await page.addInitScript(() => {
    class MockRecognition {
      processLocally = false;
      lang = "";
      continuous = false;
      onstart?: () => void;
      onend?: () => void;
      onresult?: (event: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] }) => void;
      static async available(options: { processLocally: boolean }) {
        if (!options.processLocally) throw new Error("Expected on-device availability check");
        return "available";
      }
      handleSpeech = (event: Event) => {
        const { detail } = event as CustomEvent<string>;
        this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: detail } }] });
      };
      start() {
        if (!this.processLocally || this.lang !== "en-GB") throw new Error("Expected on-device UK English");
        window.addEventListener("mock-speech", this.handleSpeech);
        this.onstart?.();
      }
      stop() {
        this.abort();
        this.onend?.();
      }
      abort() {
        window.removeEventListener("mock-speech", this.handleSpeech);
      }
    }
    Object.defineProperty(window, "SpeechRecognition", { value: MockRecognition });
  });

  await page.goto("/assessment");
  const title = page.getByLabel("Event title", { exact: true });
  const facts = page.getByLabel("Known facts", { exact: true });
  await title.fill("Fictional exercise");
  const button = page.getByRole("button", { name: "Dictation for Event title", exact: true });
  await expect(button).toHaveText("Dictation");
  await expect(button.locator("svg")).toBeVisible();
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("mock-speech", { detail: "reviewed today" })));
  await expect(title).toHaveValue("Fictional exercise reviewed today");
  await expect(facts).toHaveValue("");
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "false");

  const factsButton = page.getByRole("button", { name: "Dictation for Known facts", exact: true });
  await factsButton.click();
  await expect(factsButton).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("mock-speech", { detail: "unwanted result" })));
  await expect(page.getByRole("button", { name: "Dictation for Nuclear safety evidence and rationale", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(facts).toHaveValue("");
  await expect(title).toHaveValue("Fictional exercise reviewed today");
});

test("dictation explains unsupported browsers and keeps typing available", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechRecognition", { value: undefined });
    Object.defineProperty(window, "webkitSpeechRecognition", { value: undefined });
  });
  await page.goto("/scenarios");
  await page.getByRole("button", { name: "Dictation for Search scenarios", exact: true }).click();
  await expect(page.getByText("On-device dictation is unavailable in this browser.")).toBeVisible();
  await page.getByLabel("Search scenarios", { exact: true }).fill("S04");
  await expect(page.getByRole("heading", { name: "Repeat quality deviation" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Serious workplace injury" })).toHaveCount(0);
});
