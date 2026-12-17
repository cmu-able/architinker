import { expect, test } from "@playwright/test";

test("committing a classification shows answer-specific feedback", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");

  const qualityAttribute = page.getByRole("button", {
    name: /Quality attribute/i,
  });
  await expect(qualityAttribute).toBeVisible();
  await expect(
    page.getByText("The reservation system must store bookings in PostgreSQL."),
  ).toBeVisible();
  await qualityAttribute.click();

  const feedback = page.getByRole("region", { name: "Feedback" });
  await expect(feedback).toBeFocused();
  await expect(feedback.getByText("Incorrect", { exact: true })).toBeVisible();
  await expect(
    feedback.getByText("Technical constraint", { exact: true }),
  ).toBeVisible();
  await expect(
    feedback.getByText(
      "The statement names a technology and gives no quality target.",
    ),
  ).toBeVisible();
  await expect(
    feedback.getByText(
      "Classify a mandated implementation technology as a technical constraint.",
    ),
  ).toBeVisible();

  for (const name of [
    /Technical constraint/i,
    /Business constraint/i,
    /Functional requirement/i,
    /Quality attribute/i,
  ]) {
    await expect(page.getByRole("button", { name })).toBeDisabled();
  }
});
