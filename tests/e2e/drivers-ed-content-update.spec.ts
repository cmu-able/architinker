import { expect, test } from "@playwright/test";
import { authoredBank } from "./authored-bank.ts";
import { fileURLToPath } from "node:url";
import type { SavedSession } from "../../activities/drivers-ed/src/persistence/progress-store.ts";

const moduleUrl = `/@fs${fileURLToPath(new URL("../../activities/drivers-ed/src/persistence/progress-store.ts", import.meta.url))}`;
const saved: SavedSession = {
  format: 1,
  sessionId: "old-synthetic-session",
  bankVersion: "old-synthetic-bank",
  bankOrder: [
    {
      id: "old-synthetic-question",
      revision: 1,
      evidence_version: 1,
      concepts: ["technology-vs-quality"],
      qa_subtypes: [],
      stages: [
        {
          id: "initial",
          statement: "Synthetic old storage mandate.",
          accepted: ["TC"],
          defensible: [],
          feedback: {
            TC: { rationale: "Old TC." },
            BC: { rationale: "Old BC." },
            FR: { rationale: "Old FR." },
            QA: { rationale: "Old QA." },
          },
          takeaway: "Old synthetic takeaway.",
        },
      ],
    },
  ],
  guide: [
    { id: "technology-vs-quality", definition: "Old technology distinction." },
    { id: "function-vs-quality", definition: "Old function distinction." },
  ],
  mode: "guided",
  focus: "",
  guidedIndex: 0,
  requestedLength: 5,
  sessionLength: null,
  practice: { phase: "question", index: 0, stageIndex: 0 },
};
test.use({ baseURL: "http://127.0.0.1:4174" });

test("a saved chooser uses the current bank and remaps its distinction by ID", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(
    async ({ moduleUrl, saved }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.saveSession({ ...saved, mode: "mixed" });
    },
    { moduleUrl, saved },
  );
  await page.goto("/#/activities/drivers-ed");
  await expect(
    page.getByRole("button", { name: "Start 5 questions" }),
  ).toBeVisible({ timeout: 2000 });
  await page.getByLabel("Practice mode").selectOption("guided");
  await expect(page.getByLabel("Distinction", { exact: true })).toHaveValue(
    "technology-vs-quality",
  );
  await page.getByRole("button", { name: /^Start / }).click();
  await expect(
    page.getByRole("region", { name: "Question" }),
  ).not.toContainText("Synthetic old storage mandate.");
  await page.getByRole("button", { name: "Technical constraint" }).click();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toHaveCount(1);
  const version = await page.evaluate(async (moduleUrl) => {
    const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
      await import(moduleUrl);
    return (await store.loadSession())?.bankVersion;
  }, moduleUrl);
  expect(version).toBe(authoredBank.bank_version);
});

test("another guided session preserves its distinction across reordered guides", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(
    async ({ moduleUrl, saved }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.saveSession({
        ...saved,
        sessionLength: 1,
        practice: { phase: "complete", index: 1, stageIndex: 0 },
      });
    },
    { moduleUrl, saved },
  );
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("button", { name: "Choose another session" }).click();
  await expect(page.getByLabel("Distinction", { exact: true })).toHaveValue(
    "technology-vs-quality",
  );
});

test("Next distinction remaps its target by stable ID", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(
    async ({ moduleUrl, saved }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.saveSession({
        ...saved,
        sessionLength: 1,
        practice: { phase: "complete", index: 1, stageIndex: 0 },
      });
    },
    { moduleUrl, saved },
  );
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("button", { name: "Next distinction" }).click();
  await expect(page.getByLabel("Distinction", { exact: true })).toHaveValue(
    "function-vs-quality",
  );
});
