import { expect, test } from "@playwright/test";
import { startContinuousPractice } from "./practice-order.ts";

test.use({ baseURL: "http://127.0.0.1:4174" });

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

  await page.reload();
  await expect(session).toBeVisible();

  await navigation.getByRole("link", { name: "Back to activities" }).click();
  await expect(
    page.getByRole("heading", { name: "Software architecture practice" }),
  ).toBeVisible();

  await page.goBack();
  await expect(session).toBeVisible();
});
