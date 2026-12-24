import { expect, test } from "@playwright/test";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

test("reload restores committed feedback and the remaining session order", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page.getByRole("button", { name: "Quality attribute" }).click();
  const feedback = page.getByRole("region", { name: "Feedback" });
  await expect(feedback).toContainText(
    "The statement names a technology and gives no quality target.",
  );
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(feedback).toContainText(
    "The statement names a technology and gives no quality target.",
  );
  await feedback.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("region", { name: "Question" })).toContainText(
    "The reservation system must let customers cancel a booking.",
  );
});

test("reload preserves contextual stages, stop, extension, and summary", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  const question = page.getByRole("region", { name: "Question" });
  const feedback = page.getByRole("region", { name: "Feedback" });
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(question).toContainText("PostgreSQL");
  await page.getByRole("button", { name: "Technical constraint" }).click();
  await feedback.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Functional requirement" }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(
    feedback.getByRole("button", { name: "Reveal context" }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "The system must confirm a cancellation within two seconds.",
    ),
  ).toBeHidden();
  await feedback.getByRole("button", { name: "Stop session" }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  const summary = page.getByRole("region", { name: "Practice complete" });
  await expect(summary).toContainText("You classified 1 practice question.");
  await summary
    .getByRole("button", { name: "Continue with 1 more question" })
    .click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(question).toContainText(
    "The system must confirm a cancellation within two seconds.",
  );
  await page.getByRole("button", { name: "Functional requirement" }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(feedback).toContainText("Justifiable");
  await feedback.getByRole("button", { name: "Finish" }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(summary).toContainText("You classified 2 practice questions.");
  await summary.getByRole("button", { name: "Choose another session" }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(
    page.getByRole("region", { name: "Choose a session" }),
  ).toBeVisible();
});

test("learners can reset device-local progress from the summary", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page.getByRole("button", { name: "Technical constraint" }).click();
  await page.getByRole("button", { name: "Stop session" }).click();
  await page.getByText("Local progress", { exact: true }).click();
  await page
    .getByRole("button", { name: "Reset local progress", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Delete local progress", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Choose a session" }),
  ).toBeFocused();
  await page.reload();
  await expect(
    page.getByRole("region", { name: "Choose a session" }),
  ).toBeVisible();
});

test("a storage failure is visible and practice continues until retry succeeds", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.evaluate(() => {
    sessionStorage.setItem("synthetic-storage-failure", "true");
    const original = IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction = function (...args) {
      if (
        args[1] === "readwrite" &&
        sessionStorage.getItem("synthetic-storage-failure")
      ) {
        throw new DOMException(
          "Synthetic storage quota failure",
          "QuotaExceededError",
        );
      }
      return original.apply(this, args);
    };
  });
  await page.getByRole("button", { name: "Technical constraint" }).click();
  await expect(page.getByText(/Progress could not be saved/)).toBeVisible();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Back to activities" }).click();
  await page.getByRole("link", { name: "Resume Driver’s Ed" }).click();
  await expect(page.getByRole("region", { name: "Feedback" })).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("region", { name: "Question" })).toContainText(
    "cancel a booking",
  );
  await expect(page.getByRole("button", { name: "Retry save" })).toBeVisible();
  await page.evaluate(() =>
    sessionStorage.removeItem("synthetic-storage-failure"),
  );
  await page.getByRole("button", { name: "Retry save" }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole("region", { name: "Question" })).toContainText(
    "cancel a booking",
  );
});

test("unavailable browser storage leaves classification playable with a warning", async ({
  page,
}) => {
  await page.addInitScript(() => {
    indexedDB.open = () => {
      throw new DOMException("Synthetic blocked storage", "SecurityError");
    };
  });
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await expect(page.getByText(/Progress could not be saved/)).toBeVisible();
  await page.getByRole("button", { name: "Quality attribute" }).click();
  await expect(page.getByRole("region", { name: "Feedback" })).toBeVisible();
  await page.getByRole("link", { name: "Back to activities" }).click();
  await page.getByRole("link", { name: /(?:Open|Resume) Driver’s Ed/ }).click();
  await expect(page.getByRole("region", { name: "Feedback" })).toBeVisible();
  await expect(page.getByText(/Progress could not be saved/)).toBeVisible();
});

test("home offers to resume a saved Driver’s Ed session", async ({ page }) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page.getByRole("button", { name: "Quality attribute" }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.getByRole("link", { name: "Back to activities" }).click();
  await page
    .getByRole("link", { name: "Resume Driver’s Ed" })
    .click({ timeout: 2000 });
  await expect(page.getByRole("region", { name: "Feedback" })).toBeVisible();
});

test("a blocked reset explains how to finish and cannot be canceled", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page.getByRole("button", { name: "Technical constraint" }).click();
  await page.getByRole("button", { name: "Stop session" }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toBeVisible();
  const blocker = await page.evaluateHandle(
    () =>
      new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("architinker-drivers-ed", 2);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }),
  );
  await page.getByText("Local progress", { exact: true }).click();
  await page
    .getByRole("button", { name: "Reset local progress", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Delete local progress", exact: true })
    .click();
  await expect(
    page.getByText(
      "Close other ArchiTinker tabs to finish deleting local progress.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Keep progress" }),
  ).toBeDisabled();
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toHaveAttribute("inert", "");
  await blocker.evaluate((db) => db.close());
  await blocker.dispose();
  await expect(
    page.getByRole("region", { name: "Choose a session" }),
  ).toBeFocused();
});

test("reload during a drag restores the unanswered question", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  const question = page.getByRole("region", { name: "Question" });
  const box = await question.boundingBox();
  if (!box) throw new Error("The question must have a visible card.");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 72, box.y + box.height / 2);
  await expect(question.getByRole("status")).toHaveText(
    "Release to select Quality attribute.",
  );
  await page.reload();
  await page.mouse.up();
  await expect(question).toContainText(
    "The reservation system must store bookings in PostgreSQL.",
  );
  await expect(page.getByRole("region", { name: "Feedback" })).toBeHidden();
  await expect(question.getByRole("status")).toContainText("Swipe the card");
});

test("focused choices and session length survive reload", async ({ page }) => {
  await page.goto("http://127.0.0.1:4174/#/activities/drivers-ed");
  await page.getByLabel("Practice mode").selectOption("focused");
  await page.getByRole("radio", { name: "Continuous" }).check();
  await page
    .getByLabel("Focused practice", { exact: true })
    .selectOption("classification:QA");
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(page.getByLabel("Practice mode")).toHaveValue("focused");
  await expect(
    page.getByLabel("Focused practice", { exact: true }),
  ).toHaveValue("classification:QA");
  await page.getByLabel("Focused practice", { exact: true }).selectOption("");
  await expect(page.getByRole("radio", { name: "Continuous" })).toBeChecked();
  await page
    .getByLabel("Focused practice", { exact: true })
    .selectOption("classification:QA");
  await startContinuousPractice(page);
  await page.getByRole("button", { name: "Quality attribute" }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole("region", { name: "Feedback" })).toContainText(
    "Correct",
  );
});
