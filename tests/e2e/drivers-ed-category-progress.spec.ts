import { expect, test } from "@playwright/test";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

test.beforeEach(({ page }) => keepBankOrder(page));

test("completion shows four categories, preserves evidence after reload, and separates the next session", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page
    .getByRole("button", { name: "Quality attribute", exact: true })
    .click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page
    .getByRole("button", { name: "Functional requirement", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reveal context", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Quality attribute", exact: true })
    .click();
  await page.getByRole("button", { name: "Finish", exact: true }).click();
  const progress = page.getByRole("region", { name: "Progress by category" });
  await expect(progress).toBeVisible();
  await expect(progress.getByRole("heading", { level: 4 })).toHaveCount(4);
  const technology = progress.getByRole("article", {
    name: "Technical constraint progress",
  });
  const functional = progress.getByRole("article", {
    name: "Functional requirement progress",
  });
  const quality = progress.getByRole("article", {
    name: "Quality attribute progress",
  });
  await expect(technology.getByLabel("This session")).toContainText(
    "0% successful",
  );
  await expect(technology.getByLabel("This session")).toContainText(
    "1 incorrect",
  );
  await expect(functional.getByLabel("This session")).toContainText(
    "100% successful",
  );
  await expect(quality.getByLabel("This session")).toContainText(
    "Not practiced",
  );
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(technology.getByLabel("Overall first responses")).toContainText(
    "0% successful",
  );
  await expect(functional.getByLabel("Overall first responses")).toContainText(
    "1 distinct example",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  await page
    .getByRole("button", { name: "Choose another session", exact: true })
    .click();
  await page.getByRole("button", { name: /^Start / }).click();
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  await expect(technology.getByLabel("This session")).toContainText(
    "100% successful",
  );
  await expect(technology.getByLabel("Overall first responses")).toContainText(
    "0% successful",
  );
  await expect(functional.getByLabel("This session")).toContainText(
    "Not practiced",
  );
  await expect(functional.getByLabel("Overall first responses")).toContainText(
    "100% successful",
  );
});

test("stopping before later context keeps the opening response in category progress", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await page.getByLabel("Practice mode").selectOption("focused");
  await page.getByLabel("Focused practice").selectOption("classification:FR");
  await page.getByRole("button", { name: /^Start / }).click();
  await page
    .getByRole("button", { name: "Functional requirement", exact: true })
    .click();
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  const complete = page.getByRole("region", { name: "Practice complete" });
  await expect(complete).toContainText("You completed 0 practice questions.");
  await expect(
    complete
      .getByRole("article", { name: "Functional requirement progress" })
      .getByLabel("This session"),
  ).toContainText("1 distinct example");
  await expect(
    complete
      .getByRole("article", { name: "Quality attribute progress" })
      .getByLabel("This session"),
  ).toContainText("Not practiced");
  await complete
    .getByText("How these statistics are counted", { exact: true })
    .click();
  await expect(complete).toContainText(
    "including questions stopped before later context",
  );
});

test("unsaved session statistics warn that answers remain in the tab", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    }),
  );
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  const progress = page.getByRole("region", { name: "Progress by category" });
  await expect(progress).toContainText("Some answers are not saved.");
  await expect(
    progress
      .getByRole("article", { name: "Technical constraint progress" })
      .getByLabel("This session"),
  ).toContainText("100% successful");
  await expect(page.getByText(/Progress could not be saved/)).toBeVisible();
});

test.describe("completion across practice modes", () => {
  test.use({ baseURL: "http://127.0.0.1:4175" });
  for (const mode of ["mixed", "focused", "adaptive-preview", "guided"]) {
    test(`${mode} practice ends with category progress and next steps`, async ({
      page,
    }) => {
      await page.goto("/#/activities/drivers-ed");
      await page.getByLabel("Practice mode").selectOption(mode);
      if (mode === "focused")
        await page
          .getByLabel("Focused practice")
          .selectOption("classification:BC");
      await page.getByRole("button", { name: /^Start / }).click();
      await page
        .getByRole("button", { name: "Business constraint", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Stop session", exact: true })
        .click();
      await expect(
        page
          .getByRole("region", { name: "Progress by category" })
          .getByRole("heading", { level: 4 }),
      ).toHaveCount(4);
      await expect(
        page.getByRole("heading", { name: "Concept mastery" }),
      ).toBeVisible();
      await expect(page.getByText(/Recommended next:/)).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    });
  }
});
