import { expect, test } from "@playwright/test";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

test.use({ baseURL: "http://127.0.0.1:4175" });

test("a session can extend through the remaining questions without repeats", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("radio", { name: "Standard · 10" }).check();
  await page.getByRole("button", { name: "Start 10 questions" }).click();
  const question = page.getByRole("region", { name: "Question" });
  const summary = page.getByRole("region", { name: "Practice complete" });
  const seen = new Set<string>();
  let answered = 0;

  for (const limit of [10, 15, 16]) {
    if (answered > 0) {
      const extra = limit - answered;
      await summary
        .getByRole("button", {
          name: `Continue with ${extra} more ${extra === 1 ? "question" : "questions"}`,
        })
        .click();
      await expect(question).toBeFocused();
    }
    while (answered < limit) {
      seen.add(await question.innerText());
      await page.getByRole("button", { name: "Quality attribute" }).click();
      answered++;
      await page
        .getByRole("button", {
          name: answered === limit ? "Finish" : "Next",
          exact: true,
        })
        .click();
    }
    await expect(summary).toContainText(
      `You classified ${limit} practice questions.`,
    );
  }

  expect(seen.size).toBe(16);
  await expect(
    summary.getByRole("button", { name: /Continue with/ }),
  ).toBeHidden();
});

test("Continuous practice can stop after one answer", async ({ page }) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);

  await page.getByRole("button", { name: "Quality attribute" }).click();
  const feedback = page.getByRole("region", { name: "Feedback" });
  await feedback.getByRole("button", { name: "Stop session" }).click();

  const summary = page.getByRole("region", { name: "Practice complete" });
  await expect(summary).toHaveText(/You classified 1 practice question\./);
  await expect(summary).toBeFocused();
  await expect(feedback).toBeHidden();
});

test("Extended practice shows the available count and finishes at the end of a short bank", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("radio", { name: "Extended · 20" }).check();
  await expect(page.getByRole("status")).toHaveText("16 questions available");
  await page.getByRole("button", { name: "Start 16 questions" }).click();
  const quality = page.getByRole("button", { name: "Quality attribute" });
  for (let number = 1; number <= 16; number++) {
    await quality.click();
    await page
      .getByRole("button", {
        name: number === 16 ? "Finish" : "Next",
        exact: true,
      })
      .click();
  }
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText("You classified 16 practice questions.");
});

test("Standard practice finishes after ten questions", async ({ page }) => {
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("radio", { name: "Standard · 10" }).check();
  await page.getByRole("button", { name: "Start 10 questions" }).click();

  const quality = page.getByRole("button", { name: "Quality attribute" });
  const feedback = page.getByRole("region", { name: "Feedback" });
  for (let number = 1; number <= 10; number++) {
    await quality.click();
    await feedback
      .getByRole("button", {
        name: number === 10 ? "Finish" : "Next",
        exact: true,
      })
      .click();
  }

  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText("You classified 10 practice questions.");
});

test("Quick practice finishes after five distinct questions", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  const session = page.getByRole("region", { name: "Choose a session" });
  const question = page.getByRole("region", { name: "Question" });
  const feedback = page.getByRole("region", { name: "Feedback" });
  const summary = page.getByRole("region", { name: "Practice complete" });
  const questions = new Set<string>();

  await expect(question).toBeHidden({ timeout: 1500 });
  await expect(session.getByRole("radio", { name: "Quick · 5" })).toBeChecked();
  await session.getByRole("button", { name: "Start 5 questions" }).click();
  await expect(session).toBeHidden();
  await expect(question).toBeFocused();
  for (let number = 1; number <= 5; number++) {
    questions.add(await question.innerText());
    await page.getByRole("button", { name: "Quality attribute" }).click();
    await expect(feedback).toBeVisible();
    await expect(summary).toBeHidden();
    await feedback
      .getByRole("button", {
        name: number === 5 ? "Finish" : "Next",
        exact: true,
      })
      .click();
  }

  expect(questions.size).toBe(5);
  await expect(summary).toContainText("You classified 5 practice questions.");
  await expect(summary).toBeFocused();
});

test("the default learner build runs the approved M1 practice bank", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);

  const question = page.getByRole("region", { name: "Question" });
  const feedback = page.getByRole("region", { name: "Feedback" });
  const quality = page.getByRole("button", { name: "Quality attribute" });
  const next = feedback.getByRole("button", { name: "Next", exact: true });

  const statement = question.getByText(
    "During normal load, 95% of product searches must complete within 300 milliseconds.",
    { exact: true },
  );
  await expect(statement).toBeVisible();
  const center = await question.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
  await page.mouse.move(center.x, center.y);
  await page.mouse.down();
  await page.mouse.move(center.x + 72, center.y);
  await expect(question.getByRole("status")).toHaveText(
    "Release to select Quality attribute.",
  );
  const statementRight = await statement.evaluate(
    (element) => element.getBoundingClientRect().right,
  );
  const buttonLeft = await quality.evaluate(
    (element) => element.getBoundingClientRect().left,
  );
  expect(statementRight).toBeLessThan(buttonLeft);
  await page.mouse.up();
  await expect(feedback.getByText("Correct", { exact: true })).toBeVisible();
  await expect(feedback).toContainText(
    "Define “normal load” before measuring whether searches meet it.",
  );

  for (let remaining = 15; remaining > 0; remaining--) {
    await next.click();
    await quality.click();
  }

  await feedback.getByRole("button", { name: "Finish", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText("You classified 16 practice questions.");
});

test("each practice run keeps one shuffled order with no repeated questions", async ({
  page,
}) => {
  await page.goto("/");
  const question = page.getByRole("region", { name: "Question" });
  const feedback = page.getByRole("region", { name: "Feedback" });
  const quality = page.getByRole("button", { name: "Quality attribute" });
  const setDraw = (draw: number) =>
    page.evaluate((value) => {
      Math.random = () => value;
    }, draw);

  async function completeRun(initialDraw: number, laterDraw: number) {
    await setDraw(initialDraw);
    await page
      .getByRole("link", { name: "Open Driver’s Ed", exact: true })
      .click();
    await startContinuousPractice(page);
    await expect(question).toBeVisible();
    await setDraw(laterDraw);

    const order = [];
    for (let remaining = 16; remaining > 0; remaining--) {
      order.push(await question.innerText());
      await quality.click();
      await feedback
        .getByRole("button", {
          name: remaining > 1 ? "Next" : "Finish",
          exact: true,
        })
        .click();
    }
    await expect(
      page.getByRole("region", { name: "Practice complete" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back to activities" }).click();
    return order;
  }

  const first = await completeRun(0, 0);
  const sameStart = await completeRun(0, 0.999999);
  const differentStart = await completeRun(0.999999, 0.999999);

  expect(new Set(first).size).toBe(16);
  expect(sameStart).toEqual(first);
  expect(differentStart).not.toEqual(first);
  expect([...differentStart].sort()).toEqual([...first].sort());
});
