import type { Page } from "@playwright/test";

export async function startContinuousPractice(page: Page) {
  const session = page.getByRole("region", { name: "Choose a session" });
  await session.waitFor();
  const continuous = session.getByRole("radio", { name: "Continuous" });
  if (await continuous.count()) await continuous.check();
  await session.getByRole("button", { name: /^Start / }).click();
}

export function keepBankOrder(page: Page) {
  return page.addInitScript(() => {
    // Select the current position at each shuffle step.
    Math.random = () => 0.999999;
  });
}
