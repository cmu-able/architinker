import { expect, test, type Locator } from "@playwright/test";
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

  for (const [dx, dy, category, rationale] of [
    [
      0,
      -72,
      "Business constraint",
      "The mandate directly restricts the implementation technology.",
    ],
    [
      0,
      72,
      "Technical constraint",
      "The statement mandates a particular storage technology.",
    ],
    [
      -72,
      0,
      "Functional requirement",
      "The statement prescribes a technology for storing bookings.",
    ],
    [
      72,
      0,
      "Quality attribute",
      "The statement names a technology and gives no quality target.",
    ],
  ] as const) {
    await page.goto("/");
    await page.getByRole("link", { name: "Open Driver’s Ed" }).click();
    await startContinuousPractice(page);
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
    const explanation = feedback.getByText(rationale, { exact: true });
    await expect(explanation).toBeVisible();
    await expect(feedback).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(explanation).toBeVisible();
    await feedback.getByRole("button", { name: "Stop session" }).click();
    await page.getByRole("button", { name: "Choose another session" }).click();
    await expect(
      page.getByText("Progress saved on this device.", { exact: true }),
    ).toHaveCount(1);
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
  const instructions =
    "Swipe the card, use the arrow keys, or choose an answer button.";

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
      end === "touchCancel"
        ? "Release to select Business constraint."
        : instructions,
    );
    await input.send("Input.dispatchTouchEvent", {
      type: end,
      touchPoints: [],
    });

    await expect(feedback).toBeHidden();
    await expect(preview).toHaveText(instructions);
  }

  const { x, y } = await cardCenter(question);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 72);
  await expect(preview).toHaveText("Release to select Technical constraint.");
  await page.mouse.up();
  await expect(feedback.getByText("Correct", { exact: true })).toBeVisible();
});

test("a touch drag outside the question still scrolls the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 380 });
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await expect(page.getByRole("region", { name: "Question" })).toBeVisible();
  const input = await page.context().newCDPSession(page);

  await input.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 5, y: 300 }],
  });
  for (const y of [240, 180, 120]) {
    await input.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: 5, y }],
    });
  }
  await input.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });

  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await expect(page.getByRole("region", { name: "Feedback" })).toBeHidden();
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
