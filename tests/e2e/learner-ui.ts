import { expect, type Page } from "@playwright/test";

// Status names and state attributes describe observable UI state. Copy and
// disclosure visibility can change without changing when a reload is safe.
export function progressSaveStatus(page: Page) {
  return page.getByRole("status", {
    name: "Progress save status",
    exact: true,
    includeHidden: true,
  });
}

export async function waitForProgressSaved(page: Page) {
  await expect(progressSaveStatus(page)).toHaveAttribute(
    "data-save-state",
    "saved",
  );
}

export async function expectProgressSaveFailure(page: Page) {
  await expect(progressSaveStatus(page)).toHaveAttribute(
    "data-save-state",
    "failed",
  );
  await expect(progressSaveStatus(page)).toBeVisible();
}

export function offlineAvailability(page: Page) {
  return page.getByRole("status", {
    name: "Offline availability",
    exact: true,
    includeHidden: true,
  });
}

export async function waitForOfflineReady(page: Page) {
  await expect(offlineAvailability(page)).toHaveAttribute(
    "data-offline-state",
    "ready",
  );
}

export async function openAppSettings(page: Page) {
  await page
    .getByRole("button", { name: "ArchiTinker settings", exact: true })
    .click();
  const settings = page.getByRole("dialog", {
    name: "ArchiTinker settings",
    exact: true,
  });
  if (!(await offlineAvailability(page).isVisible())) {
    await settings
      .getByText(/^(App & offline settings|App update available)$/)
      .click();
  }
  return settings;
}

export function questionStatement(page: Page) {
  // This element is the question's accessible description. Exclude control
  // instructions and swipe previews when comparing question identity.
  return page.locator("#drivers-ed-statement");
}
