import {
  questionStatement,
  progressSaveStatus,
  waitForProgressSaved,
} from "./learner-ui.ts";
import { expect, test } from "@playwright/test";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

test("one help button keeps instructions and progress off the practice screen", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await waitForProgressSaved(page);
  const help = page.getByRole("button", { name: "Help", exact: true });
  const dialog = page.getByRole("dialog", {
    name: "Driver’s Ed help",
    exact: true,
  });
  await expect(help).toHaveCount(1);
  await expect(help).toHaveText("?");
  await expect(progressSaveStatus(page)).toBeHidden();
  await help.click();
  await expect(
    dialog.getByRole("region", { name: "Answering questions" }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("region", { name: "Your progress" }),
  ).toBeVisible();
  await expect(progressSaveStatus(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(help).toBeFocused();
  await startContinuousPractice(page);
  const question = page.getByRole("region", { name: "Question" });
  await expect(question.getByRole("status")).toBeEmpty();
  await expect(page.getByText("How to answer", { exact: true })).toBeHidden();
  await expect(page.getByText("Local progress", { exact: true })).toBeHidden();
  await expect(
    page.getByText("Why this question?", { exact: true }),
  ).toBeHidden();
  await help.click();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("region", { name: "Feedback" })).toBeHidden();
  await dialog.getByRole("button", { name: "Close help", exact: true }).click();
  await expect(help).toBeFocused();
  await page.getByRole("button", { name: "Technical constraint" }).click();
  const feedback = page.getByRole("region", { name: "Feedback" });
  const original = await feedback.innerText();
  await help.click();
  await page.keyboard.press("Escape");
  await expect(feedback).toHaveText(original, { useInnerText: true });
  await expect(help).toBeFocused();
});

test("adaptive selection explanations live in help without changing the question", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await page.getByLabel("Practice mode").selectOption("adaptive-preview");
  await startContinuousPractice(page);
  const original = await questionStatement(page).innerText();
  await expect(
    page.getByText("Why this question?", { exact: true }),
  ).toBeHidden();
  await page.getByRole("button", { name: "Help", exact: true }).click();
  const explanation = page
    .getByRole("dialog", { name: "Driver’s Ed help", exact: true })
    .getByRole("region", { name: "About this question" });
  await expect(explanation.getByRole("paragraph")).not.toBeEmpty();
  await page.keyboard.press("Escape");
  await expect(questionStatement(page)).toHaveText(original, {
    useInnerText: true,
  });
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

for (const width of [320, 375]) {
  test(`help fits a ${width}px screen and keeps keyboard focus inside`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/#/activities/drivers-ed");
    await waitForProgressSaved(page);
    const help = page.getByRole("button", { name: "Help", exact: true });
    const target = await help.boundingBox();
    if (!target) throw new Error("The help button must be visible");
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(44);
    await help.click();
    const dialog = page.getByRole("dialog", {
      name: "Driver’s Ed help",
      exact: true,
    });
    await expect(
      dialog.getByRole("button", { name: "Close help", exact: true }),
    ).toBeFocused();
    expect(
      await dialog.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBe(true);
    const bounds = await dialog.boundingBox();
    if (!bounds) throw new Error("Help must be visible");
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    expect(bounds.y).toBeGreaterThanOrEqual(0);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(640);
    // Check actual dialog controls; Tab may also reach browser chrome.
    await page.keyboard.press("Tab");
    await expect(
      dialog.getByRole("button", { name: "Reset local progress", exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    const close = dialog.getByRole("button", {
      name: "Close help",
      exact: true,
    });
    await expect(close).toBeFocused();
    await page
      .getByLabel("Practice mode")
      .evaluate((element) => element.focus());
    await expect(close).toBeFocused();
    await dialog
      .getByRole("button", { name: "Close help", exact: true })
      .focus();
    await page.screenshot({ path: testInfo.outputPath(`help-${width}.png`) });
    await page.keyboard.press("Escape");
    await expect(help).toBeFocused();
  });
}
