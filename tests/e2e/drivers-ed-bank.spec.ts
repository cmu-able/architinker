import { expect, test, type Page } from "@playwright/test";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

test.use({ baseURL: "http://127.0.0.1:4175" });

const approvedQuestionCount = 140;

async function answerQualityQuestion(page: Page) {
  const quality = page.getByRole("button", { name: "Quality attribute" });
  const feedback = page.getByRole("region", { name: "Feedback" });
  const reveal = feedback.getByRole("button", { name: "Reveal context" });

  await quality.click();
  await expect(feedback).toBeVisible();
  while (await reveal.isVisible()) {
    await reveal.click();
    await quality.click();
    await expect(feedback).toBeVisible();
  }
}

test("learners can change modes after exhausting a focused session", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  const mode = page.getByLabel("Practice mode");
  await mode.selectOption({ label: "Focused practice" });
  await page
    .getByLabel("Focused practice")
    .selectOption({ label: "Recoverability" });
  await page
    .getByRole("button", { name: "Start 3 questions", exact: true })
    .click();
  for (const action of ["Next", "Next", "Finish"]) {
    await answerQualityQuestion(page);
    await page.getByRole("button", { name: action, exact: true }).click();
  }

  const summary = page.getByRole("region", { name: "Practice complete" });
  await expect(summary).toContainText("You classified 3 practice questions.");
  await summary
    .getByRole("button", { name: "Choose another session" })
    .click({ timeout: 2000 });

  const session = page.getByRole("region", { name: "Choose a session" });
  await expect(session).toBeFocused();
  await mode.selectOption({ label: "Mixed practice" });
  await session.getByRole("button", { name: "Start 5 questions" }).click();
  const question = page.getByRole("region", { name: "Question" });
  await expect(question).toBeFocused();
  await expect(question).toContainText(
    "The retail application must use the company’s existing PostgreSQL platform for order data.",
  );
  await expect(summary).toBeHidden();
});

test("Adaptive practice preview starts a mixed session from the full bank", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#/activities/drivers-ed");
  await page
    .getByLabel("Practice mode")
    .selectOption({ label: "Focused practice" });
  await page
    .getByLabel("Focused practice")
    .selectOption({ label: "Technical constraint" });
  const mode = page.getByLabel("Practice mode");
  await mode.focus();
  await mode.selectOption({ label: "Adaptive practice (preview)" });

  const preview = page.getByRole("region", { name: "Choose a session" });
  await expect(mode).toBeFocused();
  await expect(preview).toContainText(
    "Personalized recommendations and spaced review are planned.",
  );
  await expect(preview.getByRole("status")).toHaveText(
    `${approvedQuestionCount} questions available`,
  );
  await expect(preview.getByRole("radio")).toHaveCount(4);
  const start = preview.getByRole("button", { name: "Start 5 questions" });
  await expect(start).toBeInViewport({ ratio: 1 });
  await expect(
    page.getByText("Offline practice is ready on this browser.", {
      exact: true,
    }),
  ).toBeVisible();
  // Exercise a wider fallback font as well as the platform's system UI font.
  for (const family of ["system-ui, sans-serif", "Verdana, sans-serif"]) {
    await page.locator("html").evaluate((element, family) => {
      element.style.fontFamily = family;
    }, family);
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight),
    ).toBeLessThanOrEqual(640);
    await expect(start).toBeInViewport({ ratio: 1 });
    for (const control of [
      mode,
      start,
      ...(await preview.getByRole("radio").all()),
    ]) {
      const height = await control.evaluate((element) => {
        const target =
          element instanceof HTMLInputElement
            ? element.closest("label")
            : element;
        return target?.getBoundingClientRect().height ?? 0;
      });
      expect(height).toBeGreaterThanOrEqual(44);
    }
  }
  const question = page.getByRole("region", { name: "Question" });
  await expect(question).toBeHidden();
  await start.click();

  await expect(question).toBeFocused();
  await expect(preview).toBeHidden();
  await expect(question).toContainText(
    "The retail application must use the company’s existing PostgreSQL platform for order data.",
  );
  await page.getByRole("button", { name: "Technical constraint" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(question).toContainText(
    "The initial release must be delivered before the holiday shopping season.",
  );
});

test("Guided practice lets learners jump into the sequence and continue to the next distinction", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page
    .getByLabel("Practice mode")
    .selectOption({ label: "Guided practice" });
  const guide = page.getByRole("region", { name: "Choose a session" });
  const distinction = guide.getByLabel("Distinction");
  await distinction.selectOption(
    { label: "Delivery vs response time" },
    { timeout: 2000 },
  );
  await guide
    .getByRole("button", { name: "Start 5 questions", exact: true })
    .click();
  for (const action of ["Next", "Next", "Next", "Next", "Finish"]) {
    await answerQualityQuestion(page);
    await page.getByRole("button", { name: action, exact: true }).click();
  }

  const summary = page.getByRole("region", { name: "Practice complete" });
  await summary.getByRole("button", { name: "Next distinction" }).click();
  await expect(guide).toBeFocused();
  await expect(distinction.locator("option:checked")).toHaveText(
    "Budget vs resource efficiency",
  );
  await guide.getByRole("button", { name: "Start 5 questions" }).click();
  await expect(page.getByRole("region", { name: "Question" })).toContainText(
    "The development budget must not exceed $750,000.",
  );
});

test("Guided practice introduces the first distinction before play", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page
    .getByLabel("Practice mode")
    .selectOption({ label: "Guided practice" });
  const guide = page.getByRole("region", { name: "Choose a session" });
  await expect(guide).toContainText("Function vs quality");
  await expect(guide).toContainText(
    "Distinguish what the system does from how well it does it.",
  );
  const question = page.getByRole("region", { name: "Question" });
  await expect(question).toBeHidden();
  await guide.getByRole("button", { name: "Start 5 questions" }).click();
  await expect(question).toBeFocused();
  await expect(question).toContainText(
    "95% of product searches must complete within 300 milliseconds",
  );
  await expect(guide).toBeHidden();
});

test("Focused practice can select a quality attribute subtype", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page
    .getByLabel("Practice mode")
    .selectOption({ label: "Focused practice" });
  await page
    .getByLabel("Focused practice")
    .selectOption({ label: "Response time" }, { timeout: 2000 });
  await page.getByRole("button", { name: "Start 4 questions" }).click();
  const question = page.getByRole("region", { name: "Question" });
  const quality = page.getByRole("button", { name: "Quality attribute" });
  await expect(question).toContainText(
    "95% of product searches must complete within 300 milliseconds",
  );
  await quality.click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(question).toContainText(
    "hazardous motion must cease within 100 milliseconds",
  );
  await quality.click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(question).toContainText("the app should feel quick");
  await quality.click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(question).toContainText("we need the captions to keep up");
  await quality.click();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText("You classified 4 practice questions.");
});

test("Focused practice can select a concept", async ({ page }) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page
    .getByLabel("Practice mode")
    .selectOption({ label: "Focused practice" });
  await page
    .getByLabel("Focused practice")
    .selectOption({ label: "Delivery vs response time" }, { timeout: 2000 });
  await page
    .getByRole("button", { name: "Start 5 questions", exact: true })
    .click();
  await expect(page.getByRole("region", { name: "Question" })).toContainText(
    "The initial release must be delivered before the holiday shopping season.",
  );
  for (const action of ["Next", "Next", "Next", "Next", "Finish"]) {
    await answerQualityQuestion(page);
    await page.getByRole("button", { name: action, exact: true }).click();
  }
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText("You classified 5 practice questions.");
});

test("Focused practice limits a session to the selected classification", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await page
    .getByLabel("Practice mode")
    .selectOption({ label: "Focused practice" });
  await page
    .getByLabel("Focused practice")
    .selectOption({ label: "Quality attribute" }, { timeout: 2000 });
  const qualityQuestionCount = 69;
  await startContinuousPractice(page);
  const feedback = page.getByRole("region", { name: "Feedback" });
  for (let number = 1; number <= qualityQuestionCount; number++) {
    await answerQualityQuestion(page);
    await expect(feedback.getByText("Correct", { exact: true })).toBeVisible();
    await feedback
      .getByRole("button", {
        name: number === qualityQuestionCount ? "Finish" : "Next",
        exact: true,
      })
      .click();
  }
  const summary = page.getByRole("region", { name: "Practice complete" });
  await expect(summary).toContainText(
    `You classified ${qualityQuestionCount} practice questions.`,
  );
  await expect(
    summary.getByRole("button", { name: /Continue with/ }),
  ).toBeHidden();
});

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

  while (answered < approvedQuestionCount) {
    const limit =
      answered === 0 ? 10 : Math.min(answered + 5, approvedQuestionCount);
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
      await answerQualityQuestion(page);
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

  expect(seen.size).toBe(approvedQuestionCount);
  await expect(
    summary.getByRole("button", { name: /Continue with/ }),
  ).toBeHidden();
});

test("Continuous practice can stop after one answer", async ({ page }) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);

  await page.getByRole("button", { name: "Quality attribute" }).click();
  const feedback = page.getByRole("region", { name: "Feedback" });
  await feedback.getByRole("button", { name: "Stop session" }).click();

  const summary = page.getByRole("region", { name: "Practice complete" });
  await expect(summary).toHaveText(/You classified 1 practice question\./);
  await expect(summary).toBeFocused();
  await expect(feedback).toBeHidden();
  await expect(
    summary.getByRole("button", { name: "Choose another session" }),
  ).toBeVisible();
});

test("Extended practice finishes after twenty questions", async ({ page }) => {
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("radio", { name: "Extended · 20" }).check();
<<<<<<< HEAD
  await expect(page.getByRole("status")).toHaveText(
    `${approvedQuestionCount} questions available`,
  );
  await page.getByRole("button", { name: "Start 20 questions" }).click();
  for (let number = 1; number <= 20; number++) {
    await answerQualityQuestion(page);
=======
  await expect(
    page.getByRole("status").filter({ hasText: "16 questions available" }),
  ).toHaveText("16 questions available");
  await page.getByRole("button", { name: "Start 16 questions" }).click();
  const quality = page.getByRole("button", { name: "Quality attribute" });
  for (let number = 1; number <= 16; number++) {
    await quality.click();
>>>>>>> origin/main
    await page
      .getByRole("button", {
        name: number === 20 ? "Finish" : "Next",
        exact: true,
      })
      .click();
  }
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText("You classified 20 practice questions.");
});

test("Standard practice finishes after ten questions", async ({ page }) => {
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("radio", { name: "Standard · 10" }).check();
  await page.getByRole("button", { name: "Start 10 questions" }).click();

  const feedback = page.getByRole("region", { name: "Feedback" });
  for (let number = 1; number <= 10; number++) {
    await answerQualityQuestion(page);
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
    await answerQualityQuestion(page);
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

test("the default learner build runs the approved practice bank", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);

  const question = page.getByRole("region", { name: "Question" });
  const feedback = page.getByRole("region", { name: "Feedback" });
  const quality = page.getByRole("button", { name: "Quality attribute" });
  const next = feedback.getByRole("button", { name: "Next", exact: true });

  await page.getByRole("button", { name: "Technical constraint" }).click();
  await next.click();
  await page.getByRole("button", { name: "Business constraint" }).click();
  await next.click();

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
  await expect(
    feedback.getByRole("link", { name: "Report a classification issue" }),
  ).toBeHidden();
  await expect(feedback).toContainText(
    "Define “normal load” before measuring whether searches meet it.",
  );

  for (let remaining = approvedQuestionCount - 3; remaining > 0; remaining--) {
    await next.click();
    await answerQualityQuestion(page);
  }

  await feedback.getByRole("button", { name: "Finish", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText(
    `You classified ${approvedQuestionCount} practice questions.`,
  );
});

test("each practice run keeps one shuffled order with no repeated questions", async ({
  page,
}) => {
  // This test traverses the entire approved bank three times.
  test.setTimeout(60_000);
  await page.goto("/");
  const question = page.getByRole("region", { name: "Question" });
  const feedback = page.getByRole("region", { name: "Feedback" });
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
    for (let remaining = approvedQuestionCount; remaining > 0; remaining--) {
      order.push(await question.innerText());
      await answerQualityQuestion(page);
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
    await page.getByRole("button", { name: "Choose another session" }).click();
    await expect(
      page.getByText("Progress saved on this device.", { exact: true }),
    ).toHaveCount(1);
    await page.getByRole("link", { name: "Back to activities" }).click();
    return order;
  }

  const first = await completeRun(0, 0);
  const sameStart = await completeRun(0, 0.999999);
  const differentStart = await completeRun(0.999999, 0.999999);

  expect(new Set(first).size).toBe(approvedQuestionCount);
  expect(sameStart).toEqual(first);
  expect(differentStart).not.toEqual(first);
  expect([...differentStart].sort()).toEqual([...first].sort());
});

for (const [subtype, statement, count] of [
  ["Freshness", "the listing to stay current during shift changes", 1],
  ["Data consistency", "the panels on both floors should agree", 2],
  ["Reproducibility", "regenerate it from the archived readings", 2],
  ["Backward compatibility", "regenerate maps published before the change", 2],
  ["Battery endurance", "leave enough charge in the battery", 1],
  ["Throughput", "doubling the number of files", 1],
  ["Integrity", "payment amount must reach the bank exactly as authorized", 2],
  ["Rollback", "restore the previous model", 1],
  ["Coexistence", "alarm forwarding should retain the response times", 1],
  ["Data minimization", "retain only the receipt details", 1],
  ["Deletion effectiveness", "deleted receipts should remain inaccessible", 1],
  [
    "Explanation faithfulness",
    "factors that actually influenced that decision",
    1,
  ],
  ["Authenticity", "which enrolled reader originated an entry event", 1],
] as const) {
  test(`Focused practice exposes ${subtype} from the reviewed quality mappings`, async ({
    page,
  }) => {
    await keepBankOrder(page);
    await page.goto("/#/activities/drivers-ed");
    await page
      .getByLabel("Practice mode")
      .selectOption({ label: "Focused practice" });
    await page.getByLabel("Focused practice").selectOption({ label: subtype });
    await page
      .getByRole("button", {
        name: `Start ${count} ${count === 1 ? "question" : "questions"}`,
        exact: true,
      })
      .click();
    await expect(page.getByRole("region", { name: "Question" })).toContainText(
      statement,
    );
    const feedback = page.getByRole("region", { name: "Feedback" });
    for (let index = 1; index <= count; index++) {
      await page.getByRole("button", { name: "Quality attribute" }).click();
      await expect(
        feedback.getByText("Correct", { exact: true }),
      ).toBeVisible();
      await feedback
        .getByRole("button", {
          name: index === count ? "Finish" : "Next",
          exact: true,
        })
        .click();
    }
    await expect(
      page.getByRole("region", { name: "Practice complete" }),
    ).toContainText(
      `You classified ${count} practice ${count === 1 ? "question" : "questions"}.`,
    );
  });
}
