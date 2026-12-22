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
  await expect(feedback).toContainText("Defensible");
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
