import {
  waitForProgressSaved,
  waitForOfflineReady,
  questionStatement,
} from "./learner-ui.ts";
import { expect, test, type Page } from "@playwright/test";
import { approvedQuestions, taxonomy } from "./authored-bank.ts";
import { guidedDistinctionsV1 } from "../../content/drivers-ed/guided-practice.ts";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

// Corpus traversal verifies content and selection; motion has dedicated tests.
test.use({ baseURL: "http://127.0.0.1:4175", reducedMotion: "reduce" });

const approvedQuestionCount = approvedQuestions.length;
const categoryLabels = {
  TC: "Technical constraint",
  BC: "Business constraint",
  FR: "Functional requirement",
  QA: "Quality attribute",
} as const;
type Question = (typeof approvedQuestions)[number];
function firstQuestion(pool: readonly Question[]) {
  const question = pool[0];
  if (!question) throw new Error("Expected a nonempty practice pool.");
  return question;
}
const firstApproved = firstQuestion(approvedQuestions);
const qualityQuestions = approvedQuestions.filter((question) =>
  question.stages[0].accepted.includes("QA"),
);
const subtypePools = [
  ...new Set(qualityQuestions.flatMap((question) => question.qa_subtypes)),
]
  .sort()
  .map((subtype) => ({
    subtype,
    questions: qualityQuestions.filter((question) =>
      question.qa_subtypes.includes(subtype),
    ),
  }));
const smallSubtype = subtypePools.toSorted(
  (left, right) => left.questions.length - right.questions.length,
)[0];
if (!smallSubtype) throw new Error("Expected an authored quality subtype.");
const guidedIds = guidedDistinctionsV1.filter((id) =>
  approvedQuestions.some((question) => question.concepts.includes(id)),
);
const firstGuided = guidedIds[0];
const laterGuided = guidedIds[1];
const nextGuided = guidedIds[2];
if (!firstGuided || !laterGuided || !nextGuided)
  throw new Error("Expected at least three guided distinctions.");
const forConcept = (id: string) =>
  approvedQuestions.filter((question) => question.concepts.includes(id));

async function answerExpectedQuestion(page: Page, expected: Question) {
  const question = page.getByRole("region", { name: "Question" });
  const feedback = page.getByRole("region", { name: "Feedback" });
  for (const [index, stage] of expected.stages.entries()) {
    if (index > 0)
      await feedback.getByRole("button", { name: "Reveal context" }).click();
    await expect(question).toContainText(stage.statement);
    await page
      .getByRole("button", { name: categoryLabels[stage.accepted[0]] })
      .click();
    await expect(feedback.getByText("Correct", { exact: true })).toBeVisible();
    await expect(feedback).toContainText(
      stage.feedback[stage.accepted[0]].rationale,
    );
    await expect(feedback).toContainText(stage.takeaway);
    await expect(
      feedback.getByRole("link", { name: "Report a classification issue" }),
    ).toBeHidden();
  }
}

async function completeExpectedSession(
  page: Page,
  questions: readonly Question[],
) {
  for (const [index, expected] of questions.entries()) {
    await answerExpectedQuestion(page, expected);
    await page
      .getByRole("button", {
        name: index === questions.length - 1 ? "Finish" : "Next",
        exact: true,
      })
      .click();
  }
}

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
  test.setTimeout(Math.max(30_000, smallSubtype.questions.length * 500));
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  const mode = page.getByLabel("Practice mode");
  await mode.selectOption("focused");
  await page
    .getByLabel("Focused practice")
    .selectOption(`qa-subtype:${smallSubtype.subtype}`);
  await startContinuousPractice(page);
  await completeExpectedSession(page, smallSubtype.questions);
  const summary = page.getByRole("region", { name: "Practice complete" });
  await summary
    .getByRole("button", { name: "Choose another session" })
    .click({ timeout: 2000 });
  const session = page.getByRole("region", { name: "Choose a session" });
  await expect(session).toBeFocused();
  await mode.selectOption("mixed");
  await session.getByRole("button", { name: "Start 5 questions" }).click();
  const question = page.getByRole("region", { name: "Question" });
  await expect(question).toBeFocused();
  await expect(question).toContainText(firstApproved.stages[0].statement);
  await expect(summary).toBeHidden();
});

test("Adaptive practice offers the full bank with spaced review", async ({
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
  await mode.selectOption({ label: "Adaptive practice" });

  const preview = page.getByRole("region", { name: "Choose a session" });
  await expect(mode).toBeFocused();
  await expect(preview.getByRole("paragraph")).not.toBeEmpty();
  await expect(preview.getByRole("status")).toHaveText(
    `${approvedQuestionCount} questions available`,
  );
  await expect(preview.getByRole("radio")).toHaveCount(4);
  const start = preview.getByRole("button", { name: "Start 5 questions" });
  await expect(start).toBeInViewport({ ratio: 1 });
  await waitForOfflineReady(page);
  // Exercise a wider fallback font as well as the platform's system UI font.
  for (const family of ["system-ui, sans-serif", "Verdana, sans-serif"]) {
    await page.locator("html").evaluate((element, family) => {
      element.style.fontFamily = family;
    }, family);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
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
  const statement = await questionStatement(page).innerText();
  const selected = approvedQuestions.find((item) =>
    statement.includes(item.stages[0].statement),
  );
  if (!selected)
    throw new Error("Adaptive selection must use the approved bank.");
  await answerExpectedQuestion(page, selected);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  const nextStatement = await questionStatement(page).innerText();
  expect(
    approvedQuestions.some(
      (item) =>
        item.id !== selected.id &&
        nextStatement.includes(item.stages[0].statement),
    ),
  ).toBe(true);
});

test("Guided practice lets learners jump into the sequence and continue to the next distinction", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page.getByLabel("Practice mode").selectOption("guided");
  const guide = page.getByRole("region", { name: "Choose a session" });
  const distinction = guide.getByLabel("Distinction", { exact: true });
  await distinction.selectOption(laterGuided);
  await guide.getByRole("button", { name: /^Start / }).click();
  await completeExpectedSession(page, forConcept(laterGuided).slice(0, 5));
  await page.getByRole("button", { name: "Next distinction" }).click();
  await expect(guide).toBeFocused();
  await expect(distinction).toHaveValue(nextGuided);
  await guide.getByRole("button", { name: /^Start / }).click();
  await expect(page.getByRole("region", { name: "Question" })).toContainText(
    firstQuestion(forConcept(nextGuided)).stages[0].statement,
  );
});

test("Guided practice introduces the first distinction before play", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page.getByLabel("Practice mode").selectOption("guided");
  const guide = page.getByRole("region", { name: "Choose a session" });
  await expect(guide.getByLabel("Distinction", { exact: true })).toHaveValue(
    firstGuided,
  );
  const concept = taxonomy.concepts[firstGuided];
  if (!concept) throw new Error(`Missing guided concept: ${firstGuided}`);
  await expect(guide).toContainText(concept.definition);
  const question = page.getByRole("region", { name: "Question" });
  await expect(question).toBeHidden();
  await guide.getByRole("button", { name: /^Start / }).click();
  await expect(question).toBeFocused();
  await expect(question).toContainText(
    firstQuestion(forConcept(firstGuided)).stages[0].statement,
  );
  await expect(guide).toBeHidden();
});

test("Focused practice can select a quality attribute subtype", async ({
  page,
}) => {
  test.setTimeout(Math.max(30_000, smallSubtype.questions.length * 500));
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page.getByLabel("Practice mode").selectOption("focused");
  await page
    .getByLabel("Focused practice")
    .selectOption(`qa-subtype:${smallSubtype.subtype}`);
  await startContinuousPractice(page);
  await completeExpectedSession(page, smallSubtype.questions);
});

test("Focused practice can select a concept", async ({ page }) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page.getByLabel("Practice mode").selectOption("focused");
  await page
    .getByLabel("Focused practice")
    .selectOption(`concept:${laterGuided}`);
  await page.getByRole("button", { name: /^Start / }).click();
  await completeExpectedSession(page, forConcept(laterGuided).slice(0, 5));
});

test("Focused practice limits a session to the selected classification", async ({
  page,
}) => {
  test.setTimeout(Math.max(30_000, qualityQuestions.length * 500));
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page.getByLabel("Practice mode").selectOption("focused");
  await page.getByLabel("Focused practice").selectOption("classification:QA");
  await startContinuousPractice(page);
  await completeExpectedSession(page, qualityQuestions);
  await expect(
    page.getByRole("button", { name: /Continue with/ }),
  ).toBeHidden();
});

test("a session can extend through the remaining questions without repeats", async ({
  page,
}) => {
  test.setTimeout(Math.max(30_000, approvedQuestionCount * 500));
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
      seen.add(await questionStatement(page).innerText());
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
      `You completed ${limit} practice questions.`,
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

  await answerQualityQuestion(page);
  const feedback = page.getByRole("region", { name: "Feedback" });
  await feedback.getByRole("button", { name: "Stop session" }).click();

  const summary = page.getByRole("region", { name: "Practice complete" });
  await expect(summary).toHaveText(/You completed 1 practice question\./);
  await expect(summary).toBeFocused();
  await expect(feedback).toBeHidden();
  await expect(
    summary.getByRole("button", { name: "Choose another session" }),
  ).toBeVisible();
});

test("Extended practice finishes after twenty questions", async ({ page }) => {
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("radio", { name: "Extended · 20" }).check();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: `${approvedQuestionCount} questions available` }),
  ).toHaveText(`${approvedQuestionCount} questions available`);
  await page.getByRole("button", { name: "Start 20 questions" }).click();
  for (let number = 1; number <= 20; number++) {
    await answerQualityQuestion(page);
    await page
      .getByRole("button", {
        name: number === 20 ? "Finish" : "Next",
        exact: true,
      })
      .click();
  }
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText("You completed 20 practice questions.");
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
  ).toContainText("You completed 10 practice questions.");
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
    questions.add(await questionStatement(page).innerText());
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
  await expect(summary).toContainText("You completed 5 practice questions.");
  await expect(summary).toBeFocused();
});

test("the default learner build runs the approved practice bank", async ({
  page,
}) => {
  test.setTimeout(Math.max(30_000, approvedQuestionCount * 500));
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await completeExpectedSession(page, approvedQuestions);
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText(`You completed ${approvedQuestionCount} practice questions.`);
});

test("a swiped statement stays clear of the answer button", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("button", { name: "Start 5 questions" }).click();
  const question = page.getByRole("region", { name: "Question" });
  const statement = question.getByText(firstApproved.stages[0].statement, {
    exact: true,
  });
  const quality = page.getByRole("button", { name: "Quality attribute" });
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
  await expect(page.getByRole("region", { name: "Feedback" })).toContainText(
    firstApproved.stages[0].feedback.QA.rationale,
  );
});

test("each practice run keeps one shuffled order with no repeated questions", async ({
  page,
}) => {
  // This test traverses the entire approved bank three times.
  test.setTimeout(Math.max(60_000, approvedQuestionCount * 1000));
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
      .getByRole("link", { name: "Open Drivers Ed", exact: true })
      .click();
    await startContinuousPractice(page);
    await expect(question).toBeVisible();
    await setDraw(laterDraw);

    const order = [];
    for (let remaining = approvedQuestionCount; remaining > 0; remaining--) {
      order.push(await questionStatement(page).innerText());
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
    await waitForProgressSaved(page);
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

for (const { subtype, questions } of subtypePools) {
  test(`Focused practice exposes the authored ${subtype} pool`, async ({
    page,
  }) => {
    await keepBankOrder(page);
    await page.goto("/#/activities/drivers-ed");
    await page.getByLabel("Practice mode").selectOption("focused");
    await page
      .getByLabel("Focused practice")
      .selectOption(`qa-subtype:${subtype}`);
    const count = Math.min(5, questions.length);
    await page
      .getByRole("button", {
        name: `Start ${count} ${count === 1 ? "question" : "questions"}`,
        exact: true,
      })
      .click();
    await completeExpectedSession(page, questions.slice(0, count));
    await expect(
      page.getByRole("region", { name: "Practice complete" }),
    ).toContainText(
      `You completed ${count} practice ${count === 1 ? "question" : "questions"}.`,
    );
  });
}
