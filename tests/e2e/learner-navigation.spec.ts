import { expect, test } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4174" });

test("opens the Driver’s Ed preview and returns to the activities", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Software architecture practice" }),
  ).toBeVisible();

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

  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Driver’s Ed", level: 1 }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Back to activities" }).click();
  await expect(
    page.getByRole("heading", { name: "Software architecture practice" }),
  ).toBeVisible();

  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Driver’s Ed", level: 1 }),
  ).toBeVisible();
});
