import { expect, test } from "@playwright/test";
import { authoredBank, approvedQuestions } from "./authored-bank.ts";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";

test.use({ baseURL: "http://127.0.0.1:4174" });

test("the instructor report link opens a new tab with the prefilled stage reference", async ({
  page,
  context,
}) => {
  const form = "https://docs.google.com/forms/d/e/synthetic-form/viewform";
  await context.route(`${form}?**`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<h1>Synthetic classification report form</h1>",
    }),
  );
  await keepBankOrder(page);
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("button", { name: "Start 5 questions" }).click();
  const question = approvedQuestions[0];
  if (!question)
    throw new Error("The learner bank must contain an approved question.");
  const stage = question.stages[0];
  await expect(page.getByRole("region", { name: "Question" })).toContainText(
    stage.statement,
  );
  const report = page.getByRole("link", {
    name: "Report a classification issue",
  });
  await expect(report).toBeHidden();
  await page.getByRole("button", { name: "Quality attribute" }).click();
  const opened = page.waitForEvent("popup");
  await report.click();
  const responder = await opened;
  await expect(
    responder.getByRole("heading", {
      name: "Synthetic classification report form",
    }),
  ).toBeVisible();
  const url = new URL(responder.url());
  expect(url.origin + url.pathname).toBe(form);
  expect(url.searchParams.get("entry.123")).toBe(
    `${stage.statement}\n\n${question.id} · rev ${question.revision} · stage ${stage.id} · bank ${authoredBank.bank_version} · accepted ${stage.accepted.join(", ")}`,
  );
  await expect(page.getByRole("region", { name: "Feedback" })).toBeVisible();
});

test("opens the Driver’s Ed preview and returns to the activities", async ({
  page,
  isMobile,
}) => {
  const description = page.getByText(
    "Practice classifying candidate architectural drivers and requirements.",
  );
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Software architecture practice" }),
  ).toBeVisible();
  await expect(description).toBeVisible();

  await page.getByRole("link", { name: "Open Driver’s Ed" }).click();
  await expect(page).toHaveURL(/#\/activities\/drivers-ed$/);
  await expect(page).toHaveTitle("Driver’s Ed | ArchiTinker");
  await expect(page.getByRole("note")).toBeHidden();
  const heading = page.getByRole("heading", { name: "Driver’s Ed", level: 1 });
  expect(
    await heading.evaluate((element) => element.getBoundingClientRect().height),
  ).toBeLessThanOrEqual(1);
  const session = page.getByRole("region", { name: "Choose a session" });
  await expect(session).toBeVisible();
  await expect(page.getByRole("main")).toBeFocused();
  await startContinuousPractice(page);
  await expect(
    page.getByRole("button", { name: "Business constraint" }),
  ).toBeVisible();
  const navigation = page.getByRole("navigation", {
    name: "Activity navigation",
  });
  await expect(navigation).toContainText("ArchiTinker / Driver’s Ed");
  const navPosition = await navigation.evaluate(
    (element) => element.getBoundingClientRect().top,
  );
  const question = page.getByRole("region", { name: "Question" });
  const questionPosition = await question.evaluate(
    (element) => element.getBoundingClientRect().top,
  );
  if (isMobile) expect(navPosition).toBeGreaterThan(questionPosition);
  else expect(navPosition).toBeLessThan(questionPosition);
  await expect(description).toBeHidden();

  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(question).toBeVisible();

  await navigation.getByRole("link", { name: "Back to activities" }).click();
  await expect(
    page.getByRole("heading", { name: "Software architecture practice" }),
  ).toBeVisible();

  await page.goBack();
  await expect(question).toBeVisible();
});
