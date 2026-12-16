import { expect, test, type Locator } from "@playwright/test";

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
    await page
      .getByRole("link", { name: "Open Driver’s Ed development preview" })
      .click();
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
  }
});

test("short, diagonal, and interrupted drags leave the question ready", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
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
  await page.setViewportSize({ width: 393, height: 500 });
  await page.goto("/#/activities/drivers-ed");
  await expect(page.getByRole("region", { name: "Question" })).toBeVisible();
  const input = await page.context().newCDPSession(page);

  await input.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 5, y: 400 }],
  });
  for (const y of [340, 280, 220]) {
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
