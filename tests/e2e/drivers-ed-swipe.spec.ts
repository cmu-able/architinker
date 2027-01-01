import { waitForProgressSaved } from "./learner-ui.ts";
import { expect, test, type Locator } from "@playwright/test";
import { authoredBank } from "./authored-bank.ts";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

test.beforeEach(({ page }) => keepBankOrder(page));

async function cardCenter(question: Locator) {
  await question.scrollIntoViewIfNeeded();
  return question.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
}

test("previews clear swipes and commits only when the learner releases", async ({
  page,
}) => {
  const input = await page.context().newCDPSession(page);
  const question = page.getByRole("region", { name: "Question" });
  const preview = question.getByRole("status");
  const feedback = page.getByRole("region", { name: "Feedback" });

  const stage = authoredBank.questions.find(
    (question) => question.id === "synthetic-storage",
  )?.stages[0];
  if (!stage) throw new Error("Missing synthetic-storage opening stage.");

  for (const [dx, dy, category, classification] of [
    [0, -72, "Business constraint", "BC"],
    [0, 72, "Technical constraint", "TC"],
    [-72, 0, "Functional requirement", "FR"],
    [72, 0, "Quality attribute", "QA"],
  ] as const) {
    await page.goto("/");
    await page.getByRole("link", { name: "Open Drivers Ed" }).click();
    await startContinuousPractice(page);
    await expect(question).toContainText(stage.statement);
    const start = await cardCenter(question);

    await input.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [start],
    });
    const scrollY = await page.evaluate(() => window.scrollY);
    await input.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: start.x + dx, y: start.y + dy }],
    });
    await expect(preview).toHaveText(`Release to select ${category}.`);
    await expect(feedback).toBeHidden();
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);

    await input.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    const explanation = feedback.getByText(
      stage.feedback[classification].rationale,
      { exact: true },
    );
    await expect(explanation).toBeVisible();
    await expect(feedback).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(explanation).toBeVisible();
    await feedback.getByRole("button", { name: "Stop session" }).click();
    await page.getByRole("button", { name: "Choose another session" }).click();
    await waitForProgressSaved(page);
  }
});

test("short, diagonal, and interrupted drags leave the question ready", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  const input = await page.context().newCDPSession(page);
  const question = page.getByRole("region", { name: "Question" });
  const preview = question.getByRole("status");
  const feedback = page.getByRole("region", { name: "Feedback" });

  for (const [dx, dy, end] of [
    [24, 0, "touchEnd"],
    [64, 64, "touchEnd"],
    [0, -72, "touchCancel"],
  ] as const) {
    const start = await cardCenter(question);
    await input.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [start],
    });
    await input.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: start.x + dx, y: start.y + dy }],
    });
    await expect(preview).toHaveText(
      end === "touchCancel" ? "Release to select Business constraint." : "",
    );
    await input.send("Input.dispatchTouchEvent", {
      type: end,
      touchPoints: [],
    });

    await expect(feedback).toBeHidden();
    await expect(preview).toBeEmpty();
  }

  const { x, y } = await cardCenter(question);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 72);
  await expect(preview).toHaveText("Release to select Technical constraint.");
  await page.mouse.up();
  await expect(feedback.getByText("Correct", { exact: true })).toBeVisible();
});

test("touch scrolling inside feedback keeps the card and toolbars in place", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 393, height: 380 });
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  const feedback = page.getByRole("region", { name: "Feedback", exact: true });
  await expect(feedback).toBeVisible();
  const card = await feedback.boundingBox();
  if (!card) throw new Error("The feedback card must be visible.");
  const x = card.x + 8;
  const startY = card.y + card.height - 16;
  const input = await page.context().newCDPSession(page);

  await input.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y: startY }],
  });
  for (const offset of [20, 40, 60]) {
    await input.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: startY - offset }],
    });
  }
  await input.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });

  await expect
    .poll(() => feedback.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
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
  await expect(
    page.getByRole("region", { name: "Question", exact: true }),
  ).toBeHidden();
});

test("the question card follows a drag and returns after a canceled swipe", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  const question = page.getByRole("region", { name: "Question" });
  const feedback = page.getByRole("region", { name: "Feedback" });
  const { x, y } = await cardCenter(question);

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 28, y);
  expect((await cardCenter(question)).x).toBeGreaterThan(x + 5);
  await page.mouse.up();

  await expect
    .poll(async () => Math.abs((await cardCenter(question)).x - x))
    .toBeLessThan(1);
  await expect(feedback).toBeHidden();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 72, y);
  await expect(question.getByRole("status")).toHaveText(
    "Release to select Quality attribute.",
  );
  expect((await cardCenter(question)).x).toBeCloseTo(x, 0);
  await page.mouse.up();
  await expect(feedback).toBeFocused();
});
