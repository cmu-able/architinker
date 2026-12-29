import { expect, test } from "@playwright/test";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

test.beforeEach(({ page }) => keepBankOrder(page));

test("a transient history-read failure preserves truthful save status and can be retried", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const getAll = IDBObjectStore.prototype.getAll;
    let failHistory = true;
    IDBObjectStore.prototype.getAll = function (...args) {
      if (this.name === "attempts" && failHistory) {
        failHistory = false;
        throw new DOMException(
          "Synthetic history read failure",
          "UnknownError",
        );
      }
      return getAll.apply(this, args);
    };
  });
  await page.goto("/#/activities/drivers-ed");
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(/Learning history could not be read/),
  ).toBeVisible();
  await expect(page.getByText(/Progress could not be saved/)).toHaveCount(0);
  await startContinuousPractice(page);
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toBeVisible();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Retry loading history", exact: true })
    .click();
  await expect(
    page.getByText(/Learning history could not be read/),
  ).toHaveCount(0);
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toBeVisible();
});

for (const pending of [false, true]) {
  test(`a new adaptive session avoids the last ${pending ? "pending" : "committed"} misconception question`, async ({
    page,
  }) => {
    if (pending)
      await page.addInitScript(() => {
        const add = IDBObjectStore.prototype.add;
        IDBObjectStore.prototype.add = function (...args) {
          if (this.name === "attempts")
            throw new DOMException(
              "Synthetic write failure",
              "QuotaExceededError",
            );
          return add.apply(this, args);
        };
      });
    await page.goto("/#/activities/drivers-ed");
    await startContinuousPractice(page);
    const question = page.getByRole("region", { name: "Question" });
    await expect(question).toContainText("PostgreSQL");
    await page
      .getByRole("button", { name: "Quality attribute", exact: true })
      .click();
    if (pending)
      await expect(page.getByText(/Progress could not be saved/)).toBeVisible();
    else
      await expect(
        page.getByText("Progress saved on this device.", { exact: true }),
      ).toBeVisible();
    await page
      .getByRole("button", { name: "Stop session", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Choose another session", exact: true })
      .click();
    await page.getByLabel("Practice mode").selectOption("adaptive-preview");
    await page.getByRole("button", { name: /^Start / }).click();
    await expect(question).not.toContainText("PostgreSQL");
    await expect(question).toContainText("cancel");
  });
}

test("home retains pending evidence with an unsaved warning and clears it after recovery", async ({
  page,
}) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("synthetic-block-answer-writes", "yes");
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (...args) {
      if (
        this.name === "attempts" &&
        sessionStorage.getItem("synthetic-block-answer-writes")
      )
        throw new DOMException("Synthetic write failure", "QuotaExceededError");
      return add.apply(this, args);
    };
  });
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  await expect(page.getByText(/Progress could not be saved/)).toBeVisible();
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  await page
    .getByText("Concept mastery and next steps", { exact: true })
    .click();
  await page.getByText("Evidence by concept", { exact: true }).click();
  await expect(
    page
      .getByRole("region", { name: "Concept mastery" })
      .getByText(/1 distinct example/)
      .first(),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to activities" }).click();
  await page.getByText("Evidence by concept", { exact: true }).click();
  await expect(
    page
      .getByRole("region", { name: "Concept mastery" })
      .getByText(/1 distinct example/)
      .first(),
  ).toBeVisible();
  await expect(
    page.getByText(/Includes unsaved answers held in this tab/),
  ).toBeVisible();
  await page.evaluate(() =>
    sessionStorage.removeItem("synthetic-block-answer-writes"),
  );
  await page.getByRole("link", { name: /^(Resume|Open) Driver’s Ed$/ }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to activities" }).click();
  await page.getByText("Evidence by concept", { exact: true }).click();
  await expect(
    page
      .getByRole("region", { name: "Concept mastery" })
      .getByText(/1 distinct example/)
      .first(),
  ).toBeVisible();
  await expect(
    page.getByText(/Includes unsaved answers held in this tab/),
  ).toHaveCount(0);
});
