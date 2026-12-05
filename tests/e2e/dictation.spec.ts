import { expect, test } from "@playwright/test";

test("dictation appends to the selected free-text field and stops on navigation", async ({ page }) => {
  await page.addInitScript(() => {
    class MockRecognition extends EventTarget {
      lang = "";
      continuous = true;
      interimResults = true;
      handleSpeech = (event: Event) => {
        const { detail } = event as CustomEvent<string>;
        this.dispatchEvent(Object.assign(new Event("result"), {
          results: [{ isFinal: true, 0: { transcript: detail } }]
        }));
      };
      start() {
        if (this.lang !== "en-GB" || this.continuous || this.interimResults) {
          throw new Error("Expected single-utterance UK English");
        }
        window.addEventListener("mock-speech", this.handleSpeech);
        this.dispatchEvent(new Event("start"));
      }
      stop() {
        this.abort();
        this.dispatchEvent(new Event("end"));
      }
      abort() {
        window.removeEventListener("mock-speech", this.handleSpeech);
      }
    }
    Object.defineProperty(window, "SpeechRecognition", { value: undefined });
    Object.defineProperty(window, "webkitSpeechRecognition", { value: MockRecognition });
  });

  await page.goto("/assessment");
  const title = page.getByLabel("Event title", { exact: true });
  const facts = page.getByLabel("Known facts", { exact: true });
  await title.fill("Fictional exercise");
  const button = page.getByRole("button", { name: "Dictation for Event title", exact: true });
  await expect(button).toHaveText("Dictation");
  await expect(button.locator("svg")).toBeVisible();
  await button.click();
  await expect(page.getByText(/Your browser may send microphone audio/)).toBeVisible();
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(title).toBeFocused();
  await button.click();
  await page.getByRole("button", { name: "Start dictation", exact: true }).click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("mock-speech", { detail: "reviewed today" })));
  await expect(title).toHaveValue("Fictional exercise");
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await expect(title).toHaveValue("Fictional exercise reviewed today");
  await expect(facts).toHaveValue("");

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

test("dictation focuses the field for keyboard dictation when browser support is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechRecognition", { value: undefined });
    Object.defineProperty(window, "webkitSpeechRecognition", { value: undefined });
  });
  await page.goto("/scenarios");
  await page.getByRole("button", { name: "Dictation for Search scenarios", exact: true }).click();
  await expect(page.getByText(/Use your keyboard’s Dictation shortcut/)).toBeVisible();
  const search = page.getByLabel("Search scenarios", { exact: true });
  await expect(search).toBeFocused();
  await search.fill("S04");
  await expect(page.getByRole("heading", { name: "Repeat quality deviation" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Serious workplace injury" })).toHaveCount(0);
});
