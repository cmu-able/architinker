import { progressSaveStatus, waitForProgressSaved } from "./learner-ui.ts";
import { expect, test } from "@playwright/test";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

test("practice keeps routine status in settings and teaches controls once per visit", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  const saved = progressSaveStatus(page);
  await waitForProgressSaved(page);
  await expect(saved).toBeHidden();
  await page.getByText("Local progress", { exact: true }).click();
  await expect(saved).toBeVisible();
  await page.getByText("Local progress", { exact: true }).click();
  await startContinuousPractice(page);
  const question = page.getByRole("region", { name: "Question" });
  await expect(question).toContainText("Swipe the card");
  await page.getByRole("button", { name: "Technical constraint" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(question).not.toContainText("Swipe the card");
  await expect(
    page.getByRole("button", { name: "Functional requirement" }),
  ).toBeVisible();
  await page.getByText("How to answer", { exact: true }).click();
  await expect(
    page.getByText(
      "Swipe the card, use the arrow keys, or choose an answer button.",
      { exact: true },
    ),
  ).toBeVisible();
});

test("the guide uses numbered examples and keeps caveats in About", async ({
  page,
}) => {
  await page.goto(
    "http://127.0.0.1:4175/#/activities/drivers-ed/qualities/performance",
  );
  await expect(
    page.getByText("Driver’s Ed · Reference", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByText("Synthetic example; agree targets with stakeholders.", {
      exact: true,
    }),
  ).toHaveCount(0);
  await page.getByText("Worked examples", { exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Example 1", exact: true }),
  ).toBeVisible();
  await page.goto("http://127.0.0.1:4175/#/activities/drivers-ed/qualities");
  await page.getByText("About this guide", { exact: true }).click();
  await expect(
    page.getByText(/The scenarios are teaching examples/),
  ).toBeVisible();
  await expect(
    page.getByText(
      /Content version:|Reading the guide earns|explicitly authored tags/,
    ),
  ).toHaveCount(0);
});
