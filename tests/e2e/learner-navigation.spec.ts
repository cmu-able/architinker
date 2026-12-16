import { expect, test } from "@playwright/test";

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

  await page
    .getByRole("link", { name: "Open Driver’s Ed development preview" })
    .click();
  await expect(page).toHaveURL(/#\/activities\/drivers-ed$/);
  await expect(page).toHaveTitle("Driver’s Ed | ArchiTinker");
  await expect(
    page.getByRole("heading", { name: "Driver’s Ed", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("note")).toHaveText(
    "Development preview. This example uses synthetic content.",
  );
  await expect(
    page.getByRole("button", { name: "Business constraint" }),
  ).toBeVisible();
  await expect(page.getByRole("main")).toBeFocused();
  const navigation = page.getByRole("navigation", {
    name: "Activity navigation",
  });
  await expect(navigation).toContainText("ArchiTinker / Driver’s Ed");
  const navPosition = await navigation.evaluate(
    (element) => element.getBoundingClientRect().top,
  );
  const titlePosition = await page
    .getByRole("heading", { name: "Driver’s Ed", level: 1 })
    .evaluate((element) => element.getBoundingClientRect().top);
  if (isMobile) expect(navPosition).toBeGreaterThan(titlePosition);
  else expect(navPosition).toBeLessThan(titlePosition);
  await expect(description).toBeHidden();

  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Driver’s Ed", level: 1 }),
  ).toBeVisible();

  await navigation.getByRole("link", { name: "Back to activities" }).click();
  await expect(
    page.getByRole("heading", { name: "Software architecture practice" }),
  ).toBeVisible();

  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Driver’s Ed", level: 1 }),
  ).toBeVisible();
});
