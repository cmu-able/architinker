import { waitForProgressSaved } from "./learner-ui.ts";
import { expect, test } from "@playwright/test";
import type { SavedSession } from "../../activities/drivers-ed/src/persistence/progress-store.ts";

// Read the user-visible session through the same IndexedDB contract as the app.
async function savedSession(page: import("@playwright/test").Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("architinker-drivers-ed", 2);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      return await new Promise<SavedSession>((resolve, reject) => {
        const request = db
          .transaction("sessions")
          .objectStore("sessions")
          .get("current");
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } finally {
      db.close();
    }
  });
}

test("adaptive choices and reasons survive reload and answers retain algorithm attribution", async ({
  page,
}) => {
  await page.goto("/#/activities/drivers-ed");
  await page.getByLabel("Practice mode").selectOption("adaptive-preview");
  await page.getByRole("button", { name: /^Start / }).click();
  await waitForProgressSaved(page);
  const before = await savedSession(page);
  const first = before.bankOrder[0];
  expect(first?.domain).toBeTruthy();
  expect(before.learning?.algorithmVersion).toBe("drivers-ed-learning/1");
  expect(before.learning?.recommendations[first?.id ?? ""]).toBeDefined();
  await page.reload();
  await expect(page.getByRole("region", { name: "Question" })).toContainText(
    first?.stages[0].statement ?? "missing",
  );
  expect((await savedSession(page)).learning).toEqual(before.learning);
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  await waitForProgressSaved(page);
  const attempts = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const request = indexedDB.open("architinker-drivers-ed", 2);
      request.onsuccess = () => resolve(request.result);
    });
    try {
      return await new Promise<unknown[]>((resolve) => {
        const request = db
          .transaction("attempts")
          .objectStore("attempts")
          .getAll();
        request.onsuccess = () => resolve(request.result);
      });
    } finally {
      db.close();
    }
  });
  expect(attempts).toEqual([
    expect.objectContaining({
      algorithmVersion: "drivers-ed-learning/1",
      configurationVersion: "drivers-ed-pilot/1",
    }),
  ]);
  for (const _stage of first?.stages.slice(1) ?? []) {
    expect(_stage.id).toBeTruthy();
    await page
      .getByRole("button", { name: "Reveal context", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Technical constraint", exact: true })
      .click();
    await waitForProgressSaved(page);
  }
  await page
    .getByRole("region", { name: "Feedback" })
    .getByRole("button", { name: /Next|Finish/, exact: true })
    .click();
  await waitForProgressSaved(page);
  const after = await savedSession(page);
  expect(after.bankOrder[0]?.id).toBe(first?.id);
  expect(after.bankOrder[1]?.id).not.toBe(first?.id);
  expect(
    after.learning?.recommendations[after.bankOrder[1]?.id ?? ""],
  ).toBeDefined();
});

test("home and session summaries explain concept mastery without gating practice", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Concept mastery" }),
  ).toBeVisible();
  await expect(
    page.getByRole("note", { name: "Recommended practice" }),
  ).toContainText(/adaptive practice/i);
  await page.getByRole("link", { name: "Open Driver’s Ed" }).click();
  await page
    .getByText("Concept mastery and next steps", { exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Concept mastery" }),
  ).toBeVisible();
  await page.getByLabel("Practice mode").selectOption("adaptive-preview");
  await page.getByRole("button", { name: /^Start / }).click();
  await page.getByRole("button", { name: "Help", exact: true }).click();
  const help = page.getByRole("dialog", {
    name: "Driver’s Ed help",
    exact: true,
  });
  await expect(
    help
      .getByRole("region", { name: "About this question" })
      .getByRole("paragraph"),
  ).not.toBeEmpty();
  await help.getByRole("button", { name: "Close help", exact: true }).click();
  await page
    .getByRole("button", { name: "Technical constraint", exact: true })
    .click();
  await page.getByRole("button", { name: "Stop session", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Practice complete" }),
  ).toContainText("Concept mastery");
  await page
    .getByText("Concept mastery and next steps", { exact: true })
    .click();
  await page.getByText("Evidence by concept", { exact: true }).click();
  await expect(
    page
      .getByRole("region", { name: "Concept mastery" })
      .getByText(/1 distinct example/)
      .first(),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Continue with/ }),
  ).toBeEnabled();
});
