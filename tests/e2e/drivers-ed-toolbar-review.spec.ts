import { expect, test, type Locator, type Page } from "@playwright/test";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";
import { questionStatement, waitForProgressSaved } from "./learner-ui.ts";

test.beforeEach(({ page }) => keepBankOrder(page));

async function reviewProgress(page: Page) {
  const trigger = page.getByRole("button", { name: "Progress", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", {
    name: "Drivers Ed progress",
    exact: true,
  });
  await expect(
    dialog.getByRole("region", { name: "Progress by category", exact: true }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("heading", { name: "Concept mastery", exact: true }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Close progress", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
}

async function dragCard(page: Page, card: Locator, dx: number, dy = 0) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map((animation) => animation.finished.catch(() => undefined)),
    );
  });
  await card.scrollIntoViewIfNeeded();
  const box = await card.boundingBox();
  if (!box) throw new Error("The review card must be visible.");
  const x = box.x + 8;
  const y = Math.min(
    Math.max(90, box.y + 70),
    (page.viewportSize()?.height ?? 800) - 110,
  );
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 8 });
  await page.mouse.up();
}

test("global and activity tools stay separate with progress available in every practice state", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await waitForProgressSaved(page);
  const top = page.getByRole("navigation", {
    name: "Application navigation",
    exact: true,
  });
  const bottom = page.getByRole("navigation", {
    name: "Drivers Ed tools",
    exact: true,
  });
  const back = top.getByRole("link", {
    name: "Back to activities",
    exact: true,
  });
  const identity = top.getByRole("link", { name: "Drivers Ed", exact: true });
  await expect(back.locator("img")).toHaveAttribute("src", /\/icon\.svg$/);
  await expect(back).toContainText("←");
  await expect(identity.locator("img")).toHaveAttribute(
    "src",
    /\/drivers-ed-icon\.svg$/,
  );
  await expect(
    bottom
      .getByRole("button", { name: "Quality guide", exact: true })
      .locator("img"),
  ).toHaveAttribute("src", /\/drivers\.svg$/);
  await expect(bottom.getByRole("button")).toHaveCount(3);
  await expect(bottom).not.toContainText(/Quality guide|Progress|Help/);
  const topBox = await top.boundingBox();
  const iconBox = await identity.boundingBox();
  const bottomBox = await bottom.boundingBox();
  if (!topBox || !iconBox || !bottomBox)
    throw new Error("Both toolbars and the activity icon must be visible.");
  expect(iconBox.x + iconBox.width / 2).toBeCloseTo(
    topBox.x + topBox.width / 2,
    0,
  );
  expect(bottomBox.y + bottomBox.height).toBeCloseTo(
    page.viewportSize()?.height ?? 0,
    0,
  );
  await reviewProgress(page);
  await startContinuousPractice(page);
  const original = await questionStatement(page).innerText();
  await reviewProgress(page);
  await expect(questionStatement(page)).toHaveText(original, {
    useInnerText: true,
  });
  const settings = top.getByRole("button", {
    name: "ArchiTinker settings",
    exact: true,
  });
  await settings.click();
  const settingsDialog = page.getByRole("dialog", {
    name: "ArchiTinker settings",
    exact: true,
  });
  await expect(settingsDialog).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("region", { name: "Feedback", exact: true }),
  ).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  const feedback = page.getByRole("region", { name: "Feedback", exact: true });
  const result = await feedback.innerText();
  await reviewProgress(page);
  await expect(feedback).toHaveText(result, { useInnerText: true });
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  await reviewProgress(page);
  await expect(
    page.getByRole("region", { name: "Practice complete", exact: true }),
  ).toBeVisible();
});

test("the toolbars and card frame fit the viewport while feedback scrolls inside", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  for (const viewport of [
    { width: 320, height: 640 },
    { width: 393, height: 740 },
    { width: 740, height: 360 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(viewport);
    const top = page.getByRole("navigation", {
      name: "Application navigation",
      exact: true,
    });
    const bottom = page.getByRole("navigation", {
      name: "Drivers Ed tools",
      exact: true,
    });
    const question = page.getByRole("region", {
      name: "Question",
      exact: true,
    });
    await expect(top).toBeInViewport({ ratio: 1 });
    await expect(bottom).toBeInViewport({ ratio: 1 });
    await expect(question).toBeInViewport({ ratio: 1 });
    const bounds = await question.boundingBox();
    const upper = await top.boundingBox();
    const lower = await bottom.boundingBox();
    if (!bounds || !upper || !lower)
      throw new Error("The card and both toolbars must be visible.");
    expect(bounds.y).toBeGreaterThanOrEqual(upper.y + upper.height);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(lower.y);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }
  await page.setViewportSize({ width: 320, height: 360 });
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  const feedback = page.getByRole("region", { name: "Feedback", exact: true });
  await expect(feedback).toBeInViewport({ ratio: 1 });
  await feedback
    .getByRole("button", { name: "Stop session", exact: true })
    .scrollIntoViewIfNeeded();
  await expect(feedback).toBeInViewport({ ratio: 1 });
  await expect(
    page.getByRole("navigation", {
      name: "Application navigation",
      exact: true,
    }),
  ).toBeInViewport({ ratio: 1 });
  await expect(
    page.getByRole("navigation", { name: "Drivers Ed tools", exact: true }),
  ).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

for (const width of [320, 1280]) {
  test(`dialog close icons stay pinned while content scrolls at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 360 });
    await page.goto("/#/activities/drivers-ed");
    await waitForProgressSaved(page);
    for (const tool of [
      {
        trigger: "Progress",
        dialog: "Drivers Ed progress",
        close: "Close progress",
        content: "Progress details",
      },
      {
        trigger: "Help",
        dialog: "Drivers Ed help",
        close: "Close help",
        content: "Help content",
      },
      {
        trigger: "Quality guide",
        dialog: "Quality attribute guide",
        close: "Close quality guide",
        content: "Quality guide content",
      },
    ]) {
      await page
        .getByRole("button", { name: tool.trigger, exact: true })
        .click();
      const dialog = page.getByRole("dialog", {
        name: tool.dialog,
        exact: true,
      });
      if (tool.trigger === "Quality guide") {
        await dialog
          .getByRole("searchbox", { name: "Find a quality" })
          .fill("performance");
        await dialog
          .getByRole("button", { name: "Performance", exact: true })
          .click();
      }
      const close = dialog.getByRole("button", {
        name: tool.close,
        exact: true,
      });
      await expect(close).toHaveText("×");
      const before = await close.boundingBox();
      if (!before) throw new Error("The close icon must be visible.");
      const content = dialog.getByRole("region", {
        name: tool.content,
        exact: true,
      });
      await content.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
      });
      const after = await close.boundingBox();
      if (!after) throw new Error("The close icon must remain visible.");
      expect(after.y).toBeCloseTo(before.y, 0);
      expect(after.x).toBeCloseTo(before.x, 0);
      await expect(close).toBeInViewport({ ratio: 1 });
      await close.click();
      await expect(dialog).toBeHidden();
    }
  });
}

test("answered cards flip by button and mouse or touch-style drag without changing the answer", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  const original = await questionStatement(page).innerText();
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  const feedback = page.getByRole("region", { name: "Feedback", exact: true });
  const statement = page.getByRole("region", {
    name: "Statement",
    exact: true,
  });
  const result = await feedback.innerText();
  await feedback
    .getByRole("button", { name: "View statement", exact: true })
    .click();
  await expect(statement).toBeFocused();
  await expect(statement).toContainText(original);
  await expect(feedback).toBeHidden();
  await reviewProgress(page);
  await expect(statement).toBeVisible();
  for (const label of [
    "Technical constraint",
    "Business constraint",
    "Functional requirement",
    "Quality attribute",
  ]) {
    await expect(
      page.getByRole("button", { name: label, exact: true }),
    ).toBeDisabled();
  }
  await dragCard(page, statement, 18);
  await expect(statement).toBeVisible();
  await dragCard(page, statement, 72);
  await expect(feedback).toBeVisible();
  await expect(feedback).toHaveText(result, { useInnerText: true });
  await dragCard(page, feedback, 72);
  await expect(statement).toBeVisible();
  await statement
    .getByRole("button", { name: "View answer", exact: true })
    .click();
  await expect(feedback).toHaveText(result, { useInnerText: true });
  await waitForProgressSaved(page);
  await page.reload();
  await expect(feedback).toHaveText(result, { useInnerText: true });
  await feedback.getByRole("button", { name: "Next", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Question", exact: true }),
  ).toBeVisible();
  await expect(questionStatement(page)).not.toHaveText(original, {
    useInnerText: true,
  });
});

test("reduced motion preserves card review without rotation animations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  await page
    .getByRole("button", { name: "View statement", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Statement", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "View answer", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Feedback", exact: true }),
  ).toBeVisible();
  const feedback = page.getByRole("region", { name: "Feedback", exact: true });
  const before = await feedback.boundingBox();
  if (!before) throw new Error("The feedback card must be visible.");
  await page.mouse.move(before.x + 8, before.y + 50);
  await page.mouse.down();
  await page.mouse.move(before.x + 80, before.y + 50, { steps: 8 });
  const during = await feedback.boundingBox();
  if (!during)
    throw new Error(
      "Reduced motion must keep the feedback face visible during a drag.",
    );
  expect(during.width).toBeCloseTo(before.width, 0);
  await page.mouse.up();
  await expect(
    page.getByRole("region", { name: "Statement", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((animation) => animation.playState === "running").length,
    ),
  ).toBe(0);
});
