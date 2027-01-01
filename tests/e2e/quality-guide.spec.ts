import { waitForProgressSaved } from "./learner-ui.ts";
import { expect, test } from "@playwright/test";
import { approvedQuestions } from "./authored-bank.ts";
import { keepBankOrder } from "./practice-order.ts";

test.use({ baseURL: "http://127.0.0.1:4174" });

test("mobile guide keeps global navigation above content and topic navigation at the bottom", async ({
  page,
}, testInfo) => {
  for (const width of [375, 320]) {
    const height = width === 375 ? 812 : 640;
    await page.setViewportSize({ width, height });
    await page.goto(
      "/#/activities/drivers-ed/qualities/functional-completeness",
    );
    const heading = page.getByRole("heading", {
      name: "Functional completeness",
      exact: true,
    });
    await expect(heading).toBeFocused();
    await page.evaluate(() => window.scrollTo(0, 0));
    const title = await heading.boundingBox();
    const navigation = page.getByRole("navigation", {
      name: "Quality navigation",
      exact: true,
    });
    const bar = await navigation.boundingBox();
    if (!title || !bar)
      throw new Error("The title and bottom navigation must be visible.");
    const global = await page
      .getByRole("navigation", { name: "Application navigation" })
      .boundingBox();
    if (!global) throw new Error("Global navigation must be visible.");
    expect(title.y).toBeGreaterThanOrEqual(global.y + global.height);
    expect(title.y - global.y - global.height).toBeLessThanOrEqual(24);
    expect(bar.y).toBeGreaterThanOrEqual(height - 80);
    expect(bar.y + bar.height).toBeCloseTo(height, 0);
    await expect(
      page.getByRole("heading", { name: "You might hear", exact: true }),
    ).toBeInViewport();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: testInfo.outputPath(`compact-guide-${width}.png`),
    });
    const parent = navigation.getByRole("link", {
      name: "Back to Functional suitability",
      exact: true,
    });
    const parentBox = await parent.boundingBox();
    if (!parentBox) throw new Error("The parent navigation must be visible.");
    expect(parentBox.height).toBeGreaterThanOrEqual(44);
    await parent.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", {
        name: "Functional suitability",
        exact: true,
      }),
    ).toBeFocused();
    const browse = navigation.getByRole("button", {
      name: "Browse quality hierarchy",
      exact: true,
    });
    await browse.click();
    const hierarchy = page.getByRole("navigation", {
      name: "Quality breadcrumbs",
    });
    await expect(hierarchy).toBeVisible();
    await hierarchy
      .getByRole("link", { name: "Quality guide", exact: true })
      .focus();
    await page.keyboard.press("Escape");
    await expect(hierarchy).toBeHidden();
    await expect(browse).toBeFocused();
    await page.keyboard.press("Enter");
    await page
      .getByRole("navigation", { name: "Quality breadcrumbs" })
      .getByRole("link", { name: "Quality guide", exact: true })
      .click();
    await expect(
      page.getByRole("searchbox", { name: "Find a quality" }),
    ).toBeVisible();
    await page
      .getByRole("navigation", { name: "Application navigation" })
      .getByRole("link", { name: "Back to activities", exact: true })
      .click();
    await expect(
      page.getByRole("heading", {
        name: "Software architecture practice",
        exact: true,
      }),
    ).toBeVisible();
  }
});

test("drills through quality pages with keyboard, parent links, and browser history", async ({
  page,
  context,
}, testInfo) => {
  if (testInfo.project.name === "mobile-chromium")
    await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#/activities/drivers-ed/qualities");
  const topics = page.getByRole("navigation", { name: "Quality topics" });
  await expect(
    topics.getByRole("link", { name: "Recoverability", exact: true }),
  ).toHaveCount(0);
  const reliability = topics.getByRole("link", {
    name: "Reliability",
    exact: true,
  });
  await expect(reliability).toHaveAttribute(
    "href",
    "#/activities/drivers-ed/qualities/reliability",
  );
  await page.screenshot({
    path: testInfo.outputPath("quality-index.png"),
    fullPage: true,
  });
  if (testInfo.project.name === "desktop-chromium") {
    const [linkedPage] = await Promise.all([
      context.waitForEvent("page"),
      reliability.click({ modifiers: ["ControlOrMeta"] }),
    ]);
    await expect(
      linkedPage.getByRole("heading", { name: "Reliability", exact: true }),
    ).toBeVisible();
    await linkedPage.close();
  }
  await reliability.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Reliability", exact: true }),
  ).toBeFocused();
  await page.screenshot({
    path: testInfo.outputPath("quality-parent.png"),
    fullPage: true,
  });
  const subtopics = page.getByRole("navigation", { name: "Subtopics" });
  await subtopics
    .getByRole("link", { name: "Recoverability", exact: true })
    .click();
  await expect(page).toHaveURL(/qualities\/recoverability$/);
  await expect(
    page.getByRole("heading", { name: "Recoverability", exact: true }),
  ).toBeFocused();
  const browse = page.getByRole("button", {
    name: "Browse quality hierarchy",
    exact: true,
  });
  if (await browse.isVisible()) await browse.click();
  const breadcrumbs = page.getByRole("navigation", {
    name: "Quality breadcrumbs",
  });
  await expect(
    breadcrumbs.getByText("Recoverability", { exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    breadcrumbs.getByRole("link", { name: "Reliability", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Back to Reliability", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Reliability", exact: true }),
  ).toBeFocused();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Recoverability", exact: true }),
  ).toBeFocused();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Reliability", exact: true }),
  ).toBeFocused();
  await page.goForward();
  await expect(
    page.getByRole("heading", { name: "Recoverability", exact: true }),
  ).toBeFocused();
  await page.reload();
  await expect(page).toHaveTitle(/Recoverability.*Drivers Ed/);
  await expect(
    page.getByRole("heading", { name: "Recoverability", exact: true }),
  ).toBeFocused();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  await page.screenshot({
    path: testInfo.outputPath("quality-drill-down.png"),
    fullPage: true,
  });
});

test("explores the quality map and compares neighboring concerns", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed/qualities");
  await expect(
    page.getByRole("heading", {
      name: /quality attribute guide/i,
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Find a quality" })
    .fill("recoverability");
  await page
    .getByRole("navigation", { name: "Quality topics" })
    .getByRole("link", { name: "Recoverability", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Recoverability", exact: true }),
  ).toBeVisible();
  const browse = page.getByRole("button", {
    name: "Browse quality hierarchy",
    exact: true,
  });
  if (await browse.isVisible()) await browse.click();
  await expect(
    page
      .getByRole("navigation", { name: "Quality breadcrumbs" })
      .getByRole("link", { name: "Reliability", exact: true }),
  ).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("searchbox", { name: "Find a quality" }),
  ).toHaveValue("recoverability");
  await page
    .getByRole("navigation", { name: "Quality topics" })
    .getByRole("link", { name: "Recoverability", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Ask stakeholders" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Compare with Availability", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Availability", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Open Availability entry", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Availability", exact: true }),
  ).toBeVisible();
});

test("starts exact-tag practice and returns from the guide to the same feedback", async ({
  page,
}) => {
  await keepBankOrder(page);
  const id = "privacy";
  const expected = approvedQuestions.filter(
    (question) =>
      question.stages[0].accepted.includes("QA") &&
      question.qa_subtypes.includes(id),
  );
  await page.goto(`/#/activities/drivers-ed/qualities/${id}`);
  await page
    .getByRole("button", { name: "Practise Privacy", exact: true })
    .click();
  await expect(page.getByLabel("Practice mode")).toHaveValue("focused");
  await expect(
    page.getByLabel("Focused practice", { exact: true }),
  ).toHaveValue(`qa-subtype:${id}`);
  await page.getByRole("button", { name: /^Start / }).click();
  const question = page.getByRole("region", { name: "Question" });
  const first = expected[0];
  if (!first)
    throw new Error("The selected quality needs an approved practice example.");
  await expect(question).toContainText(first.stages[0].statement);
  await page
    .getByRole("button", { name: "Quality attribute", exact: true })
    .click();
  const feedback = page.getByRole("region", { name: "Feedback" });
  const originalFeedback = await feedback.innerText();
  const trigger = feedback.getByRole("button", {
    name: "Privacy",
    exact: true,
  });
  await trigger.click();
  const dialog = page.getByRole("dialog", {
    name: /quality attribute guide/i,
    exact: true,
  });
  await expect(
    dialog.getByRole("heading", { name: "Privacy", exact: true }),
  ).toBeVisible();
  await expect(dialog.getByRole("button", { name: /^Practise / })).toHaveCount(
    0,
  );
  await dialog
    .getByRole("navigation", { name: "Subtopics" })
    .getByRole("button", { name: "Data minimization", exact: true })
    .click();
  await expect(
    dialog.getByRole("heading", { name: "Data minimization", exact: true }),
  ).toBeFocused();
  await expect(page).toHaveURL(/#\/activities\/drivers-ed$/);
  await dialog
    .getByRole("button", { name: "Back to Privacy", exact: true })
    .click();
  await expect(
    dialog.getByRole("heading", { name: "Privacy", exact: true }),
  ).toBeFocused();
  await expect(
    dialog.getByText("Worked examples", { exact: true }),
  ).toHaveCount(0);
  await dialog.getByRole("button", { name: "Close quality guide" }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(feedback).toHaveText(originalFeedback, { useInnerText: true });
  await waitForProgressSaved(page);
  await page.reload();
  await expect(feedback).toHaveText(originalFeedback, { useInnerText: true });
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(feedback).toHaveText(originalFeedback, { useInnerText: true });
});

test("supports glossary search and clearly unavailable practice pools on a narrow screen", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#/activities/drivers-ed/qualities/functional-suitability");
  await expect(
    page.getByRole("status", { name: "Practice availability" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /^Practise / })).toHaveCount(0);
  await page
    .getByRole("link", { name: "Back to quality guide", exact: true })
    .click();
  await page.getByLabel("Browse as").selectOption("alphabetical");
  await page
    .getByRole("searchbox", { name: "Find a quality" })
    .fill("not-a-quality-term");
  await expect(page.getByRole("status")).toHaveText("0 matching entries");
  await page
    .getByRole("searchbox", { name: "Find a quality" })
    .fill("freshness");
  await page
    .getByRole("navigation", { name: "Quality topics" })
    .getByRole("link", { name: "Freshness", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Freshness", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByText(/A propagation-delay requirement also concerns performance/),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "A measurable scenario", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.screenshot({
    path: testInfo.outputPath("quality-guide-mobile.png"),
    fullPage: true,
  });
});

test("changing the suggested quality keeps the chosen session after reload", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed/qualities/privacy");
  await page
    .getByRole("button", { name: "Practise Privacy", exact: true })
    .click();
  await page
    .getByLabel("Focused practice", { exact: true })
    .selectOption("qa-subtype:availability");
  await page.getByRole("button", { name: /^Start / }).click();
  await page
    .getByRole("button", { name: "Quality attribute", exact: true })
    .click();
  const feedback = page.getByRole("region", { name: "Feedback" });
  const original = await feedback.innerText();
  await waitForProgressSaved(page);
  await page.reload();
  await expect(feedback).toHaveText(original, { useInnerText: true });
});

test("returns from an unavailable entry to the quality index", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed/qualities/unknown-quality");
  await expect(
    page.getByRole("heading", { name: "Entry unavailable", exact: true }),
  ).toBeFocused();
  await page
    .getByRole("link", { name: "Back to quality guide", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: /quality attribute guide/i,
      exact: true,
    }),
  ).toBeFocused();
  await expect(
    page.getByRole("searchbox", { name: "Find a quality" }),
  ).toBeVisible();
});
