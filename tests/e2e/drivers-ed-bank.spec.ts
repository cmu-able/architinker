import { expect, test } from "@playwright/test";
import { keepBankOrder } from "./practice-order.ts";

test.use({ baseURL: "http://127.0.0.1:4175" });

const approvedQuestionCount = 34;

test("the default learner build runs the approved M1 practice bank", async ({
  page,
}) => {
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");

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

  for (let remaining = approvedQuestionCount - 1; remaining > 0; remaining--) {
    await next.click();
    await quality.click();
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
    await expect(question).toBeVisible();
    await setDraw(laterDraw);

    const order = [];
    for (let remaining = approvedQuestionCount; remaining > 0; remaining--) {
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

  expect(new Set(first).size).toBe(approvedQuestionCount);
  expect(sameStart).toEqual(first);
  expect(differentStart).not.toEqual(first);
  expect([...differentStart].sort()).toEqual([...first].sort());
});
