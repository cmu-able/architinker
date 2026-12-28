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
