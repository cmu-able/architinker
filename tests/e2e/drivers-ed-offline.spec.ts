import {
  questionStatement,
  waitForProgressSaved,
  offlineAvailability,
  waitForOfflineReady,
  openAppSettings,
} from "./learner-ui.ts";
import { expect, test } from "@playwright/test";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

import { startOfflineServer } from "./offline-server.ts";

test.use({ baseURL: "http://127.0.0.1:4175" });

test("the quality reference and its deep links work after an offline reload", async ({
  page,
  context,
}) => {
  await page.goto("/#/activities/drivers-ed/qualities/grounding");
  await waitForOfflineReady(page);
  const readiness = offlineAvailability(page);
  await expect(readiness).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Check for updates" }),
  ).toBeHidden();
  await openAppSettings(page);
  await expect(readiness).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Check for updates" }),
  ).toBeVisible();
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Grounding", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Compare with Correctness and accuracy",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("complementary", { name: "Comparison" }),
  ).toContainText("Correctness and accuracy");
  await page
    .getByRole("link", { name: "Back to Output quality", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Output quality", exact: true }),
  ).toBeFocused();
  await page
    .getByRole("navigation", { name: "Subtopics" })
    .getByRole("link", { name: "Grounding", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Grounding", exact: true }),
  ).toBeFocused();
  const bottomNavigation = page.getByRole("navigation", {
    name: "Quality navigation",
    exact: true,
  });
  if (await bottomNavigation.isVisible()) {
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    const settings = await page
      .getByRole("button", { name: "ArchiTinker settings", exact: true })
      .boundingBox();
    const bar = await bottomNavigation.boundingBox();
    if (!settings || !bar)
      throw new Error("Global settings and topic navigation must be visible.");
    expect(settings.y + settings.height).toBeLessThanOrEqual(bar.y);
  }
});

test("the approved app resumes feedback and continues practice after an offline reload", async ({
  page,
  context,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await waitForOfflineReady(page);
  await startContinuousPractice(page);
  const question = page.getByRole("region", { name: "Question" });
  const originalQuestion = await questionStatement(page).innerText();
  await page.getByRole("button", { name: "Quality attribute" }).click();
  const feedback = page.getByRole("region", { name: "Feedback" });
  const originalFeedback = await feedback.innerText();
  await waitForProgressSaved(page);
  await context.setOffline(true);
  await page.reload();
  await expect(feedback).toHaveText(originalFeedback, { useInnerText: true });
  await feedback.getByRole("button", { name: "Next", exact: true }).click();
  await expect(question).toBeVisible();
  await expect(questionStatement(page)).not.toHaveText(originalQuestion, {
    useInnerText: true,
  });
  await page.getByRole("button", { name: "Technical constraint" }).click();
  await expect(feedback).toBeVisible();
});

test("an update under a static prefix waits until the session is stopped", async ({
  page,
}) => {
  const server = await startOfflineServer();
  try {
    await keepBankOrder(page);
    await page.goto(`${server.url}#/activities/drivers-ed`);
    await waitForOfflineReady(page);
    await page.reload(); // The first installed worker controls this navigation.
    await startContinuousPractice(page);
    const statement = await questionStatement(page).innerText();
    server.upgrade();
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.getRegistration())?.update();
    });
    await page.waitForFunction(async () =>
      Boolean((await navigator.serviceWorker.getRegistration())?.waiting),
    );
    await expect(questionStatement(page)).toHaveText(statement, {
      useInnerText: true,
    });
    await openAppSettings(page);
    await expect(
      page.getByRole("button", { name: "Update app", exact: true }),
    ).toBeHidden();
    await page
      .getByRole("button", { name: "Close settings", exact: true })
      .click();
    await page.getByRole("button", { name: "Technical constraint" }).click();
    await expect(page.getByRole("region", { name: "Feedback" })).toBeVisible();
    await openAppSettings(page);
    await expect(
      page.getByRole("button", { name: "Update app", exact: true }),
    ).toBeHidden();
    await page
      .getByRole("button", { name: "Close settings", exact: true })
      .click();
    await page.getByRole("button", { name: "Stop session" }).click();
    await openAppSettings(page);
    await page
      .getByRole("button", { name: "Update app", exact: true })
      .click({ timeout: 2000 });
    await expect(
      page.locator('meta[name="synthetic-release"]'),
    ).toHaveAttribute("content", "two");
    await expect(
      page.getByRole("region", { name: "Practice complete" }),
    ).toContainText("You completed 1 practice question.");
  } finally {
    await server.close();
  }
});

test("a failed update keeps the previous cached app available offline", async ({
  page,
  context,
}) => {
  const server = await startOfflineServer();
  try {
    await page.goto(`${server.url}#/activities/drivers-ed`);
    await waitForOfflineReady(page);
    await page.reload();
    server.upgrade(true);
    await openAppSettings(page);
    await page.getByRole("button", { name: "Check for updates" }).click();
    await expect(page.getByText(/Update could not be completed/)).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Update app", exact: true }),
    ).toBeHidden();
    await context.setOffline(true);
    await page.reload();
    await expect(
      page.getByRole("region", { name: "Choose a session" }),
    ).toBeVisible();
    await expect(page.locator('meta[name="synthetic-release"]')).toHaveCount(0);
    await startContinuousPractice(page);
    await page.getByRole("button", { name: "Quality attribute" }).click();
    await expect(page.getByRole("region", { name: "Feedback" })).toBeVisible();
  } finally {
    await server.close();
  }
});

test("updating another tab leaves an active contextual item untouched", async ({
  page,
  context,
}) => {
  const server = await startOfflineServer();
  try {
    await keepBankOrder(page);
    await page.goto(`${server.url}#/activities/drivers-ed`);
    await waitForOfflineReady(page);
    await page.reload();
    await startContinuousPractice(page);
    await page.getByRole("button", { name: "Technical constraint" }).click();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page.getByRole("button", { name: "Functional requirement" }).click();
    const other = await context.newPage();
    await other.goto(server.url);
    await waitForOfflineReady(other);
    server.upgrade();
    await openAppSettings(other);
    await other.getByRole("button", { name: "Check for updates" }).click();
    await other
      .getByRole("button", { name: "Update app", exact: true })
      .click();
    await expect(
      other.locator('meta[name="synthetic-release"]'),
    ).toHaveAttribute("content", "two");
    const feedback = page.getByRole("region", { name: "Feedback" });
    await expect(
      feedback.getByRole("button", { name: "Reveal context" }),
    ).toBeVisible();
    await expect(page.locator('meta[name="synthetic-release"]')).toHaveCount(0);
    await feedback.getByRole("button", { name: "Reveal context" }).click();
    await expect(page.getByRole("region", { name: "Question" })).toContainText(
      "confirm a cancellation within two seconds",
    );
    await other.close();
  } finally {
    await server.close();
  }
});

test("an uncontrolled first-visit tab reloads after explicitly activating a waiting update", async ({
  page,
  context,
}) => {
  const server = await startOfflineServer();
  try {
    await page.goto(server.url);
    await waitForOfflineReady(page);
    expect(
      await page.evaluate(() => navigator.serviceWorker.controller === null),
    ).toBe(true);
    const controlled = await context.newPage();
    await controlled.goto(server.url);
    expect(
      await controlled.evaluate(
        () => navigator.serviceWorker.controller !== null,
      ),
    ).toBe(true);
    server.upgrade();
    await openAppSettings(page);
    await page.getByRole("button", { name: "Check for updates" }).click();
    await page.getByRole("button", { name: "Update app", exact: true }).click();
    await expect(
      page.locator('meta[name="synthetic-release"]'),
    ).toHaveAttribute("content", "two");
    await controlled.close();
  } finally {
    await server.close();
  }
});
