import { expect, test } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4175" });

test("the default learner build runs the approved M1 practice bank", async ({
  page,
}) => {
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

  for (let remaining = 15; remaining > 0; remaining--) {
    await next.click();
    await quality.click();
  }

  await feedback.getByRole("button", { name: "Finish", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText("You classified 16 practice questions.");
});
