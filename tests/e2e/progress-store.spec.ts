import { expect, test } from "@playwright/test";
import { fileURLToPath } from "node:url";
import type { SavedSession } from "../../activities/drivers-ed/src/persistence/progress-store.ts";

const moduleUrl = `/@fs${fileURLToPath(new URL("../../activities/drivers-ed/src/persistence/progress-store.ts", import.meta.url))}`;
const snapshot: SavedSession = {
  format: 1,
  sessionId: "synthetic-session",
  bankVersion: "synthetic-bank-v1",
  bankOrder: [
    {
      id: "synthetic-storage",
      revision: 1,
      evidence_version: 1,
      concepts: ["technology-vs-quality"],
      qa_subtypes: [],
      stages: [
        {
          id: "initial",
          statement: "The system must use PostgreSQL.",
          accepted: ["TC"],
          defensible: [],
          feedback: {
            TC: {
              rationale: "A mandated technology limits implementation choices.",
            },
            BC: { rationale: "The statement specifies technology." },
            FR: { rationale: "The statement specifies technology." },
            QA: { rationale: "The statement specifies technology." },
          },
          takeaway: "Classify a technology mandate as a technical constraint.",
        },
      ],
    },
  ],
  guide: [],
  mode: "mixed",
  focus: "",
  guidedIndex: 0,
  requestedLength: 5,
  sessionLength: 1,
  practice: { phase: "feedback", index: 0, stageIndex: 0, answer: "TC" },
};

test.use({ baseURL: "http://127.0.0.1:4174" });

test("the progress store retains original attempt evidence after resuming feedback", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(
    async ({ moduleUrl, snapshot }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.saveSession(snapshot);
      const first = await store.loadAttempts();
      await store.saveSession(snapshot);
      return {
        session: await store.loadSession(),
        first,
        again: await store.loadAttempts(),
      };
    },
    { moduleUrl, snapshot },
  );
  expect(result.session).toEqual(snapshot);
  expect(result.first).toHaveLength(1);
  expect(result.again).toEqual(result.first);
  expect(result.first[0]).toMatchObject({
    sessionId: "synthetic-session",
    bankVersion: "synthetic-bank-v1",
    questionId: "synthetic-storage",
    revision: 1,
    evidenceVersion: 1,
    stageId: "initial",
    selected: "TC",
  });
});

test("upgrading the version 1 database preserves sessions and original evidence", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(
    async ({ moduleUrl, snapshot }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.resetProgress();
      await new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("architinker-drivers-ed", 1);
        request.onupgradeneeded = () => {
          request.result.createObjectStore("sessions");
          request.result.createObjectStore("attempts", { keyPath: "id" });
        };
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction(
            ["sessions", "attempts"],
            "readwrite",
          );
          transaction.objectStore("sessions").put(snapshot, "current");
          transaction.objectStore("attempts").put({
            id: "synthetic-session:synthetic-storage:initial",
            sessionId: "synthetic-session",
            bankVersion: "synthetic-bank-v1",
            questionId: "synthetic-storage",
            revision: 1,
            evidenceVersion: 1,
            stageId: "initial",
            selected: "TC",
            occurredAt: "2026-12-01T12:00:00.000Z",
          });
          transaction.oncomplete = () => {
            db.close();
            resolve();
          };
          transaction.onabort = () => {
            db.close();
            reject(transaction.error);
          };
        };
      });

      return {
        session: await store.loadSession(),
        attempts: await store.loadAttempts(),
      };
    },
    { moduleUrl, snapshot },
  );
  expect(result.session).toEqual(snapshot);
  expect(result.attempts).toEqual([
    {
      format: 1,
      id: "synthetic-session:synthetic-storage:initial",
      sessionId: "synthetic-session",
      bankVersion: "synthetic-bank-v1",
      questionId: "synthetic-storage",
      revision: 1,
      evidenceVersion: 1,
      stageId: "initial",
      selected: "TC",
      occurredAt: "2026-12-01T12:00:00.000Z",
    },
  ]);
});

test("invalid saved positions are rejected without overwriting progress", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(
    async ({ moduleUrl, snapshot }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.saveSession(snapshot);
      let rejected = false;
      try {
        await store.saveSession({
          ...snapshot,
          practice: { phase: "question", index: 0, stageIndex: 99 },
        });
      } catch {
        rejected = true;
      }
      return { rejected, session: await store.loadSession() };
    },
    { moduleUrl, snapshot },
  );
  expect(result.rejected).toBe(true);
  expect(result.session).toEqual(snapshot);
});

test("an aborted answer rolls back atomically and is retained by the next save", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(
    async ({ moduleUrl, snapshot }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      const ready = {
        ...snapshot,
        practice: { phase: "question" as const, index: 0, stageIndex: 0 },
      };
      await store.saveSession(ready);
      // Abort at the IndexedDB boundary after the session put, before the attempt can commit.
      const original = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function (...args) {
        const request = original.apply(this, args);
        if (this.name === "attempts") this.transaction.abort();
        return request;
      };
      let rejected = false;
      try {
        await store.saveSession(snapshot);
      } catch {
        rejected = true;
      } finally {
        IDBObjectStore.prototype.add = original;
      }
      const afterAbort = {
        session: await store.loadSession(),
        attempts: await store.loadAttempts(),
      };
      await store.saveSession({
        ...snapshot,
        practice: { phase: "complete", index: 1, stageIndex: 0 },
      });
      return {
        rejected,
        ready,
        afterAbort,
        recovered: await store.loadAttempts(),
      };
    },
    { moduleUrl, snapshot },
  );
  expect(result.rejected).toBe(true);
  expect(result.afterAbort).toEqual({ session: result.ready, attempts: [] });
  expect(result.recovered).toHaveLength(1);
  expect(result.recovered[0]).toMatchObject({
    questionId: "synthetic-storage",
    selected: "TC",
  });
});

test("a failed migration reports failure and permits explicit local reset", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(async (moduleUrl) => {
    const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
      await import(moduleUrl);
    await store.resetProgress();
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open("architinker-drivers-ed", 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("sessions");
        request.result.createObjectStore("attempts", { keyPath: "id" });
      };
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction("attempts", "readwrite");
        transaction
          .objectStore("attempts")
          .put({ id: "damaged-synthetic-attempt" });
        transaction.oncomplete = () => {
          db.close();
          resolve();
        };
        transaction.onabort = () => {
          db.close();
          reject(transaction.error);
        };
      };
      request.onerror = () => reject(request.error);
    });

    let rejected = false;
    try {
      await store.loadSession();
    } catch {
      rejected = true;
    }
    await store.resetProgress();
    return {
      rejected,
      session: await store.loadSession(),
      attempts: await store.loadAttempts(),
    };
  }, moduleUrl);
  expect(result).toEqual({ rejected: true, session: null, attempts: [] });
});

test("reset stays pending while blocked and rejects concurrent old-session saves", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(
    async ({ moduleUrl, snapshot }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.saveSession(snapshot);
      const blocker = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("architinker-drivers-ed", 2);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const originalDelete = indexedDB.deleteDatabase.bind(indexedDB);
      let notifyBlocked: () => void = () => {};
      const blocked = new Promise<void>((resolve) => {
        notifyBlocked = resolve;
      });
      indexedDB.deleteDatabase = (name) => {
        const request = originalDelete(name);
        request.addEventListener("blocked", notifyBlocked);
        return request;
      };
      let settled = false;
      const reset = store.resetProgress().then(
        () => {
          settled = true;
        },
        () => {
          settled = true;
        },
      );
      await blocked;
      await Promise.resolve();
      const concurrentSave = store.saveSession(snapshot).then(
        () => false,
        () => true,
      );
      await Promise.resolve();
      const settledWhileBlocked = settled;
      blocker.close();
      await reset;
      const concurrentRejected = await concurrentSave;
      indexedDB.deleteDatabase = originalDelete;
      return {
        settledWhileBlocked,
        concurrentRejected,
        attempts: await store.loadAttempts(),
        session: await store.loadSession(),
      };
    },
    { moduleUrl, snapshot },
  );
  expect(result).toEqual({
    settledWhileBlocked: false,
    concurrentRejected: true,
    attempts: [],
    session: null,
  });
});

test("an initial read failure preserves memory progress without overwriting unread records", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(
    async ({ moduleUrl, snapshot }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.saveSession(snapshot);
      const original = indexedDB.open.bind(indexedDB);
      indexedDB.open = () => {
        throw new DOMException("Synthetic read failure", "SecurityError");
      };
      try {
        await store.resumeSession();
      } catch {
        /* Expected read failure. */
      }
      indexedDB.open = original;
      let rejected = false;
      const newSession = { ...snapshot, sessionId: "new-memory-session" };
      try {
        await store.saveSession(newSession);
      } catch {
        rejected = true;
      }
      const memory = await store.resumeSession();
      const durable = await store.loadSession();
      const disabled = store.progressWritesDisabled();
      await store.resetProgress();
      await store.saveSession(newSession);
      return {
        rejected,
        memory,
        durable,
        disabled,
        enabledAfterReset: !store.progressWritesDisabled(),
        savedAfterReset: await store.loadSession(),
      };
    },
    { moduleUrl, snapshot },
  );
  expect(result.rejected).toBe(true);
  expect(result.memory?.sessionId).toBe("new-memory-session");
  expect(result.durable).toEqual(snapshot);
  expect(result.disabled).toBe(true);
  expect(result.enabledAfterReset).toBe(true);
  expect(result.savedAfterReset?.sessionId).toBe("new-memory-session");
});

test("another guided session uses an available distinction after a guide revision", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(
    async ({ moduleUrl, snapshot }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.saveSession({
        ...snapshot,
        mode: "guided",
        guide: [
          ...Array.from({ length: 99 }, (_, index) => ({
            id: `synthetic-old-${index}`,
            definition: "Synthetic retired distinction.",
          })),
          {
            id: "technology-vs-quality",
            definition: "Synthetic original distinction.",
          },
        ],
        guidedIndex: 99,
        practice: { phase: "complete", index: 1, stageIndex: 0 },
      });
    },
    { moduleUrl, snapshot },
  );
  await page.goto("/#/activities/drivers-ed");
  await page.getByRole("button", { name: "Choose another session" }).click();
  const distinction = page.getByLabel("Distinction", { exact: true });
  await expect(distinction).toBeVisible({ timeout: 2000 });
  await expect(distinction.locator("option:checked")).toHaveCount(1);
  await page.getByRole("button", { name: /^Start / }).click();
  await expect(page.getByRole("region", { name: "Question" })).toBeVisible();
  await expect(
    page.getByText("Progress saved on this device.", { exact: true }),
  ).toBeVisible();
});

test("resaving committed feedback keeps its original evidence timestamp in memory", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00.000Z") });
  await page.goto("/");
  const first = await page.evaluate(
    async ({ moduleUrl, snapshot }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.saveSession(snapshot);
      return store.loadAttempts();
    },
    { moduleUrl, snapshot },
  );
  await page.clock.setFixedTime(new Date("2026-02-10T00:00:00.000Z"));
  const again = await page.evaluate(
    async ({ moduleUrl, snapshot }) => {
      const store: typeof import("../../activities/drivers-ed/src/persistence/progress-store.ts") =
        await import(moduleUrl);
      await store.saveSession(snapshot);
      return store.currentLearningAttempts();
    },
    { moduleUrl, snapshot },
  );
  expect(again).toEqual(first);
});
