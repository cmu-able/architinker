import type { Page } from "@playwright/test";

export function keepBankOrder(page: Page) {
  return page.addInitScript(() => {
    // Select the current position at each shuffle step.
    Math.random = () => 0.999999;
  });
}
