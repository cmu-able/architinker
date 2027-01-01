import { waitForProgressSaved } from "./learner-ui.ts";
import { expect, test, type Locator } from "@playwright/test";
import { authoredBank } from "./authored-bank.ts";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

test.beforeEach(({ page }) => keepBankOrder(page));

function bounds(locator: Locator) {
  return locator.evaluate(async (element) => {
    await Promise.all(
      element.ownerDocument
        .getAnimations()
        .map((animation) => animation.finished.catch(() => undefined)),
    );
    const { top, right, bottom, left } = element.getBoundingClientRect();
    return { top, right, bottom, left };
  });
}

test("Adaptive practice fits on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#/activities/drivers-ed");
  const session = page.getByRole("region", { name: "Choose a session" });
  await session
    .getByLabel("Practice mode")
    .selectOption({ label: "Adaptive practice" }, { timeout: 2000 });

  const start = session.getByRole("button", { name: "Start 2 questions" });
  await expect(session.getByRole("radio")).toHaveCount(0);
  await expect(start).toBeInViewport({ ratio: 1 });
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight),
  ).toBeLessThanOrEqual(640);
  await start.click();
  await expect(page.getByRole("region", { name: "Question" })).toBeFocused();
});

test("a subtype is unavailable when it only matches a later stage", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await page
    .getByLabel("Practice mode")
    .selectOption({ label: "Focused practice" });
  const focus = page.getByLabel("Focused practice");
  await expect(focus).toBeVisible();
  await expect(
    focus.getByRole("option", { name: "Performance", exact: true }),
  ).toHaveCount(0, { timeout: 2000 });
});

test("a contextual question reveals its next stage only after advancing from feedback", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  const question = page.getByRole("region", { name: "Question" });
  const feedback = page.getByRole("region", { name: "Feedback" });
  const context = page.getByText(
    "Customers already have a way to cancel. The new concern is how quickly they receive confirmation.",
  );

  await page.getByRole("button", { name: "Technical constraint" }).click();
  await feedback.getByRole("button", { name: "Next", exact: true }).click();
  await expect(question).toContainText(
    "The reservation system must let customers cancel a booking.",
  );
  await expect(context).toBeHidden();
  await page.getByRole("button", { name: "Functional requirement" }).click();
  await expect(
    feedback.getByRole("heading", { name: "Correct", exact: true }),
  ).toBeVisible();
  await expect(context).toBeHidden();
  await expect(feedback.getByText("Performance", { exact: true })).toHaveCount(
    0,
  );
  await feedback
    .getByRole("button", { name: "Reveal context" })
    .click({ timeout: 2000 });

  await expect(question).toBeFocused();
  await expect(context).toBeVisible();
  await expect(question).toContainText(
    "The system must confirm a cancellation within two seconds.",
  );
});

test("contextual feedback explains a defensible alternative", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  const feedback = page.getByRole("region", { name: "Feedback" });
  const functional = page.getByRole("button", {
    name: "Functional requirement",
  });

  await page.getByRole("button", { name: "Technical constraint" }).click();
  await feedback.getByRole("button", { name: "Next", exact: true }).click();
  await functional.click();
  await feedback.getByRole("button", { name: "Reveal context" }).click();
  await functional.click();

  await expect(
    feedback.getByRole("heading", { name: "Justifiable", exact: true }),
  ).toBeVisible();
  await expect(
    feedback.getByText("Performance", { exact: true }),
  ).toBeVisible();
  await expect(feedback).not.toContainText("When details are unclear");
  await expect(
    feedback.getByText("Quality attribute", { exact: true }),
  ).toHaveCount(0);
  await expect(feedback.getByText("Accepted classification")).toHaveCount(0);
  const headingBounds = await bounds(
    feedback.getByRole("heading", { name: "Justifiable", exact: true }),
  );
  const cardBounds = await bounds(feedback);
  expect((headingBounds.left + headingBounds.right) / 2).toBeCloseTo(
    (cardBounds.left + cardBounds.right) / 2,
    0,
  );
  await expect(feedback).toContainText(
    "If confirmation is a new capability, the statement also specifies a notification the system must provide.",
    { timeout: 2000 },
  );
});

test("the practice board fills most of a phone screen", async ({ page }) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  for (const viewport of [
    { width: 320, height: 740 },
    { width: 393, height: 852 },
  ]) {
    await page.setViewportSize(viewport);
    const board = await bounds(
      page.getByRole("group", { name: "Classification" }),
    );
    const card = await bounds(page.getByRole("region", { name: "Question" }));
    const navigation = await bounds(
      page.getByRole("navigation", { name: "Application navigation" }),
    );
    const tools = await bounds(
      page.getByRole("navigation", { name: "Drivers Ed tools" }),
    );

    expect(board.bottom - board.top).toBeGreaterThan(viewport.height * 0.66);
    expect(card.bottom - card.top).toBeGreaterThan(viewport.height * 0.5);
    expect(board.top).toBeGreaterThanOrEqual(navigation.bottom);
    expect(board.bottom).toBeLessThanOrEqual(tools.top);
    expect(tools.bottom).toBeCloseTo(viewport.height, 0);
    expect(board.right - board.left).toBeGreaterThan(viewport.width * 0.85);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(viewport.width);
  }
});

test("positions the answer buttons around the question and replaces it with feedback", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);

  const prompt = page.getByText(
    "The reservation system must store bookings in PostgreSQL.",
  );
  const business = page.getByRole("button", { name: /Business constraint/i });
  const technical = page.getByRole("button", { name: /Technical constraint/i });
  const functional = page.getByRole("button", {
    name: /Functional requirement/i,
  });
  const quality = page.getByRole("button", { name: /Quality attribute/i });
  const question = await bounds(prompt);

  expect((await bounds(business)).bottom).toBeLessThan(question.top);
  expect((await bounds(technical)).top).toBeGreaterThan(question.bottom);
  expect((await bounds(functional)).right).toBeLessThan(question.left);
  expect((await bounds(quality)).left).toBeGreaterThan(question.right);

  for (const button of [functional, quality]) {
    const label = await button.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const { width, height } = range.getBoundingClientRect();
      return { width, height };
    });
    expect(label.height).toBeGreaterThan(label.width);
  }

  await quality.click();

  await expect(prompt).toBeHidden();
  const feedback = page.getByRole("region", { name: "Feedback" });
  await expect(feedback).toBeVisible();
  const result = await bounds(feedback);
  expect(result.left).toBeLessThanOrEqual(question.left);
  expect(result.right).toBeGreaterThanOrEqual(question.right);
  expect(result.top).toBeLessThanOrEqual(question.top);
  expect(result.bottom).toBeGreaterThanOrEqual(question.bottom);
});

test("committing a classification shows answer-specific feedback", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);

  const qualityAttribute = page.getByRole("button", {
    name: /Quality attribute/i,
  });
  await expect(qualityAttribute).toBeVisible();
  await expect(
    page.getByText("The reservation system must store bookings in PostgreSQL."),
  ).toBeVisible();
  await qualityAttribute.click();

  const feedback = page.getByRole("region", { name: "Feedback" });
  await expect(feedback).toBeFocused();
  await expect(
    feedback.getByRole("heading", { name: "Incorrect", exact: true }),
  ).toBeVisible();
  await expect(feedback.getByRole("heading", { name: "Feedback" })).toHaveCount(
    0,
  );
  await expect(
    feedback.getByText("Quality focus", { exact: true }),
  ).toHaveCount(0);
  await expect(
    feedback.getByText("Correct category: Technical constraint.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Technical constraint", exact: true }),
  ).toHaveCSS("color", "rgb(188, 255, 121)");
  await expect(qualityAttribute).toHaveCSS("color", "rgb(255, 211, 165)");
  await expect(
    feedback.getByText(
      "The statement names a technology and gives no quality target.",
    ),
  ).toBeVisible();
  await expect(
    feedback.getByText(
      "Classify a mandated implementation technology as a technical constraint.",
    ),
  ).toBeVisible();

  for (const name of [
    /Technical constraint/i,
    /Business constraint/i,
    /Functional requirement/i,
    /Quality attribute/i,
  ]) {
    await expect(page.getByRole("button", { name })).toBeDisabled();
  }
});

test("keeps feedback visible until the learner advances", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);

  const next = page.getByRole("button", { name: "Next", exact: true });
  const feedback = page.getByRole("region", { name: "Feedback" });
  const quality = page.getByRole("button", { name: "Quality attribute" });
  const nextStatement = page.getByText(
    "The reservation system must let customers cancel a booking.",
  );

  await expect(next).toBeHidden();
  await quality.click();
  await expect(feedback).toBeVisible();
  await page.clock.fastForward(30_000);
  await expect(feedback).toBeVisible();
  await expect(nextStatement).toBeHidden();
  await expect(quality).toBeDisabled();
  await expect(next).toBeVisible();
  await next.click();

  await expect(nextStatement).toBeVisible();
  await expect(page.getByRole("region", { name: "Question" })).toBeFocused();
  await expect(feedback).toBeHidden();
  await expect(quality).toBeEnabled();
  await page.getByRole("button", { name: "Functional requirement" }).click();
  await expect(feedback.getByText("Correct", { exact: true })).toBeVisible();

  const summary = page.getByRole("region", { name: "Practice complete" });
  await feedback.getByRole("button", { name: "Stop session" }).click();
  await expect(summary).toContainText("You completed 1 practice question.");
  await summary
    .getByRole("button", { name: "Continue with 1 more question" })
    .click();
  await expect(page.getByRole("region", { name: "Question" })).toContainText(
    "The system must confirm a cancellation within two seconds.",
  );
  await quality.click();
  await feedback.getByRole("button", { name: "Finish" }).click();
  await expect(summary).toBeFocused();
  await expect(summary).toContainText("You completed 2 practice questions.");
  await expect(feedback).toBeHidden();
});

test("arrow keys commit the classification in the matching direction", async ({
  page,
}) => {
  const feedback = page.getByRole("region", { name: "Feedback" });

  const stage = authoredBank.questions.find(
    (question) => question.id === "synthetic-storage",
  )?.stages[0];
  if (!stage) throw new Error("Missing synthetic-storage opening stage.");

  for (const [key, classification] of [
    ["ArrowUp", "BC"],
    ["ArrowDown", "TC"],
    ["ArrowLeft", "FR"],
    ["ArrowRight", "QA"],
  ] as const) {
    await page.goto("/");
    await page.getByRole("link", { name: "Open Drivers Ed" }).click();
    // IndexedDB resume loads after route focus; tab only once the controls exist.
    await expect(
      page.getByRole("region", { name: "Choose a session" }),
    ).toBeVisible();
    await expect(page.getByRole("main")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Practice mode")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Start 2 questions" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    const question = page.getByRole("region", { name: "Question" });
    await expect(question).toBeFocused();
    await expect(question).toContainText(stage.statement);
    await page.keyboard.press(key);

    const explanation = feedback.getByText(
      stage.feedback[classification].rationale,
      { exact: true },
    );
    await expect(explanation).toBeVisible();
    await expect(feedback).toBeFocused();

    await page.keyboard.press(key === "ArrowUp" ? "ArrowDown" : "ArrowUp");
    await expect(explanation).toBeVisible();
    await feedback.getByRole("button", { name: "Stop session" }).click();
    await page.getByRole("button", { name: "Choose another session" }).click();
    await waitForProgressSaved(page);
  }
});

test("a fresh Enter press advances or finishes from the focused feedback card", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);

  const feedback = page.getByRole("region", { name: "Feedback" });
  await page.getByRole("button", { name: "Quality attribute" }).focus();
  await page.keyboard.down("Enter");
  await expect(feedback).toBeFocused();
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await expect(feedback).toBeFocused();
  await expect(feedback.getByRole("button", { name: "Next" })).toBeVisible();

  await page.keyboard.press("Enter");
  const question = page.getByRole("region", { name: "Question" });
  await expect(question).toBeFocused();
  await expect(question).toContainText(
    "The reservation system must let customers cancel a booking.",
  );

  await page.keyboard.press("ArrowLeft");
  await expect(feedback).toBeFocused();
  await expect(
    feedback.getByRole("button", { name: "Reveal context" }),
  ).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(question).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(feedback).toBeFocused();
  await expect(feedback.getByRole("button", { name: "Finish" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toBeFocused();
});
