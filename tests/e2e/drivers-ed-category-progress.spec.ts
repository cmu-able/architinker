import { expect, test } from "@playwright/test";
import { keepBankOrder, startContinuousPractice } from "./practice-order.ts";
import { approvedQuestions } from "./authored-bank.ts";

test.beforeEach(({ page }) => keepBankOrder(page));

test("compact summary keeps session actions above paired bars and distinguishes untested categories", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page
    .getByRole("button", { name: "Quality attribute", exact: true })
    .click();
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  const progress = page.getByRole("region", { name: "Progress by category" });
  const technology = progress.getByRole("article", {
    name: "Technical constraint progress",
  });
  await expect(
    technology
      .getByLabel("This session")
      .getByRole("meter", { name: "Success rate" }),
  ).toHaveAttribute("aria-valuenow", "0");
  await expect(
    technology.getByLabel("This session").getByRole("meter"),
  ).toHaveAttribute("aria-valuenow", "0");
  const quality = progress.getByRole("article", {
    name: "Quality attribute progress",
  });
  await expect(quality.getByLabel("This session")).toContainText(
    "Not practiced",
  );
  await expect(quality.getByRole("meter")).toHaveCount(0);
  await expect(
    technology
      .getByLabel("This session")
      .getByRole("meter")
      .locator(":scope > div"),
  ).toHaveCSS("background-color", "rgb(243, 152, 165)");
  const start = page.getByRole("button", {
    name: "Choose another session",
    exact: true,
  });
  await expect(start).toBeInViewport({ ratio: 1 });
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toBeVisible();
  const actionBox = await start.boundingBox();
  const statsBox = await progress.boundingBox();
  if (!actionBox || !statsBox) throw new Error("Summary is not visible");
  expect(actionBox.y + actionBox.height).toBeLessThan(statsBox.y);
  expect(statsBox.height).toBeLessThan(440);
  await page.screenshot({
    path: testInfo.outputPath("summary-320.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(start).toBeInViewport({ ratio: 1 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("summary-375.png"),
    fullPage: true,
  });
  await expect(
    page.getByText("Opening responses only.", { exact: false }),
  ).not.toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Concept mastery" }),
  ).not.toBeVisible();
  await progress
    .getByText("Counts & how these are calculated", { exact: true })
    .click();
  await expect(progress.getByText(/1 incorrect/).first()).toBeVisible();
  await page
    .getByText("Concept mastery and next steps", { exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Concept mastery" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await start.click();
  await expect(
    page.getByRole("region", { name: "Choose a session" }),
  ).toBeVisible();
});

test("completion shows four categories, preserves evidence after reload, and separates the next session", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page
    .getByRole("button", { name: "Quality attribute", exact: true })
    .click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page
    .getByRole("button", { name: "Functional requirement", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reveal context", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Quality attribute", exact: true })
    .click();
  await page.getByRole("button", { name: "Finish", exact: true }).click();
  const progress = page.getByRole("region", { name: "Progress by category" });
  await expect(progress).toBeVisible();
  await expect(progress.getByRole("heading", { level: 4 })).toHaveCount(4);
  const technology = progress.getByRole("article", {
    name: "Technical constraint progress",
  });
  const functional = progress.getByRole("article", {
    name: "Functional requirement progress",
  });
  const quality = progress.getByRole("article", {
    name: "Quality attribute progress",
  });
  await expect(
    technology.getByLabel("This session").getByRole("meter"),
  ).toHaveAttribute("aria-valuenow", "0");
  await progress
    .getByText("Counts & how these are calculated", { exact: true })
    .click();
  await expect(
    progress.getByRole("region", { name: "Technical constraint counts" }),
  ).toContainText("1 incorrect");
  await expect(functional.getByLabel("This session")).toContainText("100%");
  await expect(quality.getByLabel("This session")).toContainText(
    "Not practiced",
  );
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    technology.getByLabel("Overall first responses").getByRole("meter"),
  ).toHaveAttribute("aria-valuenow", "0");
  await progress
    .getByText("Counts & how these are calculated", { exact: true })
    .click();
  await expect(
    progress.getByRole("region", { name: "Functional requirement counts" }),
  ).toContainText("1 distinct example");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  await page
    .getByRole("button", { name: "Choose another session", exact: true })
    .click();
  await page.getByRole("button", { name: /^Start / }).click();
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  await expect(technology.getByLabel("This session")).toContainText("100%");
  await expect(
    technology.getByLabel("Overall first responses").getByRole("meter"),
  ).toHaveAttribute("aria-valuenow", "0");
  await expect(functional.getByLabel("This session")).toContainText(
    "Not practiced",
  );
  await expect(functional.getByLabel("Overall first responses")).toContainText(
    "100%",
  );
});

test("stopping before later context keeps the opening response in category progress", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await page.getByLabel("Practice mode").selectOption("focused");
  await page.getByLabel("Focused practice").selectOption("classification:FR");
  await page.getByRole("button", { name: /^Start / }).click();
  await page
    .getByRole("button", { name: "Functional requirement", exact: true })
    .click();
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  const complete = page.getByRole("region", { name: "Practice complete" });
  await expect(complete).toContainText("You completed 0 practice questions.");
  await complete
    .getByText("Counts & how these are calculated", { exact: true })
    .click();
  await expect(
    complete.getByRole("region", { name: "Functional requirement counts" }),
  ).toContainText("1 distinct example");
  await expect(
    complete
      .getByRole("article", { name: "Quality attribute progress" })
      .getByLabel("This session"),
  ).toContainText("Not practiced");
  await expect(complete).toContainText(
    "including questions stopped before later context",
  );
});

test("unsaved session statistics warn that answers remain in the tab", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    }),
  );
  await page.goto("/#/activities/drivers-ed");
  await startContinuousPractice(page);
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  const progress = page.getByRole("region", { name: "Progress by category" });
  await expect(progress).toContainText("Some answers are not saved.");
  await expect(
    progress
      .getByRole("article", { name: "Technical constraint progress" })
      .getByLabel("This session"),
  ).toContainText("100%");
  await expect(page.getByText(/Progress could not be saved/)).toBeVisible();
});

test.describe("completion across practice modes", () => {
  test.use({ baseURL: "http://127.0.0.1:4175" });
  test("paired bars distinguish periods and use yellow at 50 and 80 percent, green above 80", async ({
    page,
  }, testInfo) => {
    await page.goto("/#/activities/drivers-ed");
    await page.getByLabel("Practice mode").selectOption("focused");
    await page.getByLabel("Focused practice").selectOption("classification:TC");
    await startContinuousPractice(page);
    const examples = approvedQuestions
      .filter((question) => question.stages[0].accepted.includes("TC"))
      .slice(0, 6);
    expect(examples).toHaveLength(6);
    const labels = {
      TC: "Technical constraint",
      BC: "Business constraint",
      FR: "Functional requirement",
      QA: "Quality attribute",
    };
    const categories: (keyof typeof labels)[] = ["BC", "TC", "FR", "QA"];
    for (const [index, question] of examples.entries()) {
      for (const [stageIndex, stage] of question.stages.entries()) {
        if (stageIndex > 0)
          await page
            .getByRole("button", { name: "Reveal context", exact: true })
            .click();
        const selected =
          index === 1 && stageIndex === 0
            ? categories.find(
                (category) =>
                  !stage.accepted.includes(category) &&
                  !stage.defensible.includes(category),
              )
            : stage.accepted[0];
        if (!selected)
          throw new Error(
            "Example needs an incorrect response for this regression",
          );
        await page
          .getByRole("button", { name: labels[selected], exact: true })
          .click();
      }
      const expected =
        index === 1
          ? { rate: "50", color: "rgb(239, 209, 125)" }
          : index === 4
            ? { rate: "80", color: "rgb(239, 209, 125)" }
            : index === 5
              ? { rate: "83", color: "rgb(155, 233, 172)" }
              : null;
      if (!expected) {
        await page.getByRole("button", { name: "Next", exact: true }).click();
        continue;
      }
      await page
        .getByRole("button", { name: "Stop session", exact: true })
        .click();
      const category = page.getByRole("article", {
        name: "Technical constraint progress",
      });
      const session = category.getByLabel("This session").getByRole("meter");
      const overall = category
        .getByLabel("Overall first responses")
        .getByRole("meter");
      await expect(session).toHaveAttribute("aria-valuenow", expected.rate);
      await expect(session.locator(":scope > div")).toHaveCSS(
        "background-color",
        expected.color,
      );
      await expect(overall).toHaveAttribute("aria-valuenow", expected.rate);
      expect(
        await overall
          .locator(":scope > div")
          .evaluate((element) => getComputedStyle(element).backgroundColor),
      ).not.toBe(expected.color);
      if (index < 5)
        await page.getByRole("button", { name: /Continue with/ }).click();
    }
    await page.screenshot({
      path: testInfo.outputPath("summary-colors.png"),
      fullPage: true,
    });
  });

  for (const mode of ["mixed", "focused", "adaptive-preview", "guided"]) {
    test(`${mode} practice ends with category progress and next steps`, async ({
      page,
    }) => {
      await page.goto("/#/activities/drivers-ed");
      await page.getByLabel("Practice mode").selectOption(mode);
      if (mode === "focused")
        await page
          .getByLabel("Focused practice")
          .selectOption("classification:BC");
      await page.getByRole("button", { name: /^Start / }).click();
      await page
        .getByRole("button", { name: "Business constraint", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Stop session", exact: true })
        .click();
      await expect(
        page
          .getByRole("region", { name: "Progress by category" })
          .getByRole("heading", { level: 4 }),
      ).toHaveCount(4);
      await page
        .getByText("Concept mastery and next steps", { exact: true })
        .click();
      await expect(
        page.getByRole("heading", { name: "Concept mastery" }),
      ).toBeVisible();
      await expect(page.getByText(/Recommended next:/)).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    });
  }
});
