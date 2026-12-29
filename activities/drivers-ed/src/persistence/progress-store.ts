import * as z from "zod";
import {
  matchesPracticeFocus,
  type ClassificationQuestion,
} from "../domain/classification.ts";

const category = z.enum(["TC", "BC", "FR", "QA"]);
const position = z.int().nonnegative();
const stage = z.object({
  id: z.string().min(1),
  statement: z.string().min(1),
  additional_context: z.string().optional(),
  assumption_explanations: z.partialRecord(category, z.string()).optional(),
  accepted: z.tuple([category], category),
  defensible: z.array(category),
  feedback: z.record(
    category,
    z.object({
      rationale: z.string(),
      misconceptions: z.array(z.string()).optional(),
    }),
  ),
  takeaway: z.string(),
  instructorReportUrl: z
    .url()
    .refine((url) => url.startsWith("https://"))
    .optional(),
});
const question = z.object({
  id: z.string().min(1),
  revision: z.int().positive(),
  evidence_version: z.int().positive(),
  domain: z.string().optional(),
  concepts: z.array(z.string()),
  qa_subtypes: z.array(z.string()),
  stages: z.tuple([stage], stage),
});
const practice = z.discriminatedUnion("phase", [
  z.object({
    phase: z.literal("question"),
    index: position,
    stageIndex: position,
  }),
  z.object({
    phase: z.literal("feedback"),
    index: position,
    stageIndex: position,
    answer: category,
  }),
  z.object({
    phase: z.literal("complete"),
    index: position,
    stageIndex: position,
  }),
]);
const sessionRecordSchema = z.object({
  format: z.literal(1),
  sessionId: z.string().min(1),
  bankVersion: z.string().min(1),
  learning: z
    .object({
      algorithmVersion: z.string().min(1),
      configurationVersion: z.string().min(1),
      seed: z.int().nonnegative(),
      recommendations: z.record(
        z.string(),
        z.object({
          kind: z.enum([
            "due-review",
            "misconception",
            "transfer",
            "exploration",
            "practice",
          ]),
          text: z.string().min(1),
        }),
      ),
    })
    .optional(),
  bankOrder: z.array(question),
  guide: z.array(z.object({ id: z.string(), definition: z.string() })),
  mode: z.enum(["mixed", "focused", "guided", "adaptive-preview"]),
  focus: z.string(),
  guidedIndex: position,
  requestedLength: z.union([
    z.literal(5),
    z.literal(10),
    z.literal(20),
    z.null(),
  ]),
  sessionLength: position.nullable(),
  practice,
});
export type SavedSession = Omit<
  z.infer<typeof sessionRecordSchema>,
  "bankOrder"
> & {
  bankOrder: readonly ClassificationQuestion[];
};
function sessionQuestions(snapshot: SavedSession) {
  const focus =
    snapshot.mode === "guided"
      ? `concept:${snapshot.guide[snapshot.guidedIndex]?.id}`
      : snapshot.mode === "focused"
        ? snapshot.focus
        : "";
  return focus
    ? snapshot.bankOrder.filter((question) =>
        matchesPracticeFocus(question, focus),
      )
    : snapshot.bankOrder;
}

export const savedSessionSchema = sessionRecordSchema.superRefine(
  (value, context) => {
    const pool = sessionQuestions(value);
    const { index, stageIndex, phase } = value.practice;
    const length = value.sessionLength;
    const uniqueQuestions =
      new Set(value.bankOrder.map((question) => question.id)).size ===
      value.bankOrder.length;
    const validStages = value.bankOrder.every(
      (question) =>
        new Set(question.stages.map((stage) => stage.id)).size ===
          question.stages.length &&
        question.stages.every((stage) =>
          stage.accepted.every((label) => !stage.defensible.includes(label)),
        ),
    );
    const validPosition =
      length === null
        ? phase === "question" && index === 0 && stageIndex === 0
        : length > 0 &&
          length <= pool.length &&
          index <= length &&
          (index === pool.length
            ? phase === "complete" && stageIndex === 0
            : (phase === "complete" || index < length) &&
              stageIndex < (pool[index]?.stages.length ?? 0));
    if (
      !uniqueQuestions ||
      !validStages ||
      !validPosition ||
      (value.mode === "guided" && !value.guide[value.guidedIndex])
    ) {
      context.addIssue({
        code: "custom",
        message: "Saved session does not match its question bank and position.",
      });
    }
  },
);

const attemptSchema = z.object({
  format: z.literal(1),
  id: z.string().min(1),
  sessionId: z.string().min(1),
  bankVersion: z.string().min(1),
  questionId: z.string().min(1),
  revision: z.int().positive(),
  evidenceVersion: z.int().positive(),
  stageId: z.string().min(1),
  selected: category,
  occurredAt: z.iso.datetime(),
  algorithmVersion: z.string().optional(),
  configurationVersion: z.string().optional(),
});
export type SavedAttempt = z.infer<typeof attemptSchema>;

const databaseName = "architinker-drivers-ed";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let abandoned = false;
    const request = indexedDB.open(databaseName, 2);
    request.onupgradeneeded = (event) => {
      const transaction = request.transaction;
      if (!transaction) return;
      if (abandoned) {
        transaction.abort();
        return;
      }
      if (event.oldVersion === 0) {
        request.result.createObjectStore("sessions");
        request.result.createObjectStore("attempts", { keyPath: "id" });
      } else if (event.oldVersion === 1) {
        const cursor = transaction.objectStore("attempts").openCursor();
        cursor.onsuccess = () => {
          if (!cursor.result) return;
          const value: unknown = cursor.result.value;
          const migrated = attemptSchema.safeParse(
            value !== null && typeof value === "object"
              ? { ...value, format: 1 }
              : value,
          );
          if (!migrated.success) {
            transaction.abort();
            return;
          }
          cursor.result.update(migrated.data);
          cursor.result.continue();
        };
      }
    };
    request.onsuccess = () => {
      if (abandoned) {
        request.result.close();
        return;
      }
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      abandoned = true;
      reject(
        new Error("Close other ArchiTinker tabs to update local storage."),
      );
    };
  });
}

function completed(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Local save was interrupted."));
    transaction.onerror = () => {
      /* onabort reports the transaction failure. */
    };
  });
}

export async function loadSession(): Promise<SavedSession | null> {
  await pendingWrite.catch(() => {});
  const db = await openDatabase();
  try {
    const transaction = db.transaction("sessions", "readonly");
    const done = completed(transaction);
    const request = transaction.objectStore("sessions").get("current");
    await done;
    const value: unknown = request.result;
    return value === undefined ? null : savedSessionSchema.parse(value);
  } finally {
    db.close();
  }
}

// Keep failed local answers in memory until a later transaction saves them.
let pendingWrite: Promise<void> = Promise.resolve();
let resetInProgress: Promise<void> | undefined;
const unsavedAttempts = new Map<string, SavedAttempt>();
const knownAttempts = new Map<string, SavedAttempt>();
let unsavedSession: SavedSession | undefined;
let writesDisabled = false;

export function progressWritesDisabled() {
  return writesDisabled;
}

export async function saveSession(value: SavedSession): Promise<void> {
  if (resetInProgress) throw new Error("Local progress reset is pending.");
  const snapshot = savedSessionSchema.parse(value);
  unsavedSession = snapshot;
  if (snapshot.practice.phase === "feedback") {
    const { practice } = snapshot;
    const question = sessionQuestions(snapshot)[practice.index];
    const stage = question?.stages[practice.stageIndex];
    if (!question || !stage)
      return Promise.reject(new Error("Invalid answer position."));
    const id = `${snapshot.sessionId}:${question.id}:${stage.id}`;
    if (!unsavedAttempts.has(id))
      unsavedAttempts.set(id, {
        format: 1,
        id,
        sessionId: snapshot.sessionId,
        bankVersion: snapshot.bankVersion,
        questionId: question.id,
        revision: question.revision,
        evidenceVersion: question.evidence_version,
        stageId: stage.id,
        selected: practice.answer,
        occurredAt:
          knownAttempts.get(id)?.occurredAt ?? new Date().toISOString(),
        ...(snapshot.learning
          ? {
              algorithmVersion: snapshot.learning.algorithmVersion,
              configurationVersion: snapshot.learning.configurationVersion,
            }
          : {}),
      });
  }
  if (writesDisabled)
    throw new Error("Local writes are disabled until progress is reset.");
  const attempts = [...unsavedAttempts.values()];
  const write = pendingWrite
    .catch(() => {})
    .then(async () => {
      const committed = await persistSession(snapshot, attempts);
      if (unsavedSession === snapshot) unsavedSession = undefined;
      for (const attempt of attempts) {
        knownAttempts.set(attempt.id, committed.get(attempt.id) ?? attempt);
        if (unsavedAttempts.get(attempt.id) === attempt)
          unsavedAttempts.delete(attempt.id);
      }
    });
  pendingWrite = write;
  return write;
}

// A snapshot and all unsaved attempts commit together or roll back together.
async function persistSession(
  snapshot: SavedSession,
  attempts: readonly SavedAttempt[],
): Promise<ReadonlyMap<string, SavedAttempt>> {
  const db = await openDatabase();
  const committed = new Map(attempts.map((attempt) => [attempt.id, attempt]));
  try {
    const transaction = db.transaction(["sessions", "attempts"], "readwrite");
    const done = completed(transaction);
    try {
      transaction.objectStore("sessions").put(snapshot, "current");
      const store = transaction.objectStore("attempts");
      for (const attempt of attempts) {
        const existing = store.get(attempt.id);
        existing.onsuccess = () => {
          if (existing.result === undefined) store.add(attempt);
          else {
            const saved = attemptSchema.safeParse(existing.result);
            if (
              !saved.success ||
              saved.data.selected !== attempt.selected ||
              saved.data.revision !== attempt.revision ||
              saved.data.evidenceVersion !== attempt.evidenceVersion ||
              saved.data.bankVersion !== attempt.bankVersion
            )
              transaction.abort();
            else committed.set(attempt.id, saved.data);
          }
        };
      }
    } catch (error) {
      transaction.abort();
      await done.catch(() => {});
      throw error;
    }
    await done;
    return committed;
  } finally {
    db.close();
  }
}

export function resetProgress(onBlocked?: () => void): Promise<void> {
  if (resetInProgress) return resetInProgress;
  const reset = pendingWrite
    .catch(() => {})
    .then(
      () =>
        new Promise<void>((resolve, reject) => {
          const request = indexedDB.deleteDatabase(databaseName);
          request.onsuccess = () => {
            unsavedAttempts.clear();
            knownAttempts.clear();
            unsavedSession = undefined;
            writesDisabled = false;
            resolve();
          };
          request.onerror = () => reject(request.error);
          // A blocked delete remains live and cannot be canceled; keep the UI pending.
          request.onblocked = () => onBlocked?.();
        }),
    )
    .finally(() => {
      resetInProgress = undefined;
    });
  resetInProgress = reset;
  pendingWrite = reset;
  return reset;
}

export async function loadAttempts(): Promise<readonly SavedAttempt[]> {
  await pendingWrite.catch(() => {});
  const db = await openDatabase();
  try {
    const transaction = db.transaction("attempts", "readonly");
    const done = completed(transaction);
    const request = transaction.objectStore("attempts").getAll();
    await done;
    const value: unknown = request.result;
    const attempts = z.array(attemptSchema).parse(value);
    knownAttempts.clear();
    for (const attempt of attempts) knownAttempts.set(attempt.id, attempt);
    return attempts;
  } finally {
    db.close();
  }
}

/** Undurable answers can guide this tab without being reported as saved progress. */
export function currentLearningAttempts(): readonly SavedAttempt[] {
  return [...new Map([...knownAttempts, ...unsavedAttempts]).values()];
}

export async function hasResumableSession(): Promise<boolean> {
  const session = await resumeSession();
  return (
    session !== null &&
    session.sessionLength !== null &&
    session.practice.phase !== "complete"
  );
}

// Same-page navigation can resume a failed write without pretending it is durable.
export async function resumeSession(): Promise<SavedSession | null> {
  await pendingWrite.catch(() => {});
  if (unsavedSession) return unsavedSession;
  try {
    return await loadSession();
  } catch (error) {
    writesDisabled = true;
    throw error;
  }
}

export async function prepareForAppUpdate(): Promise<void> {
  await pendingWrite;
  if (unsavedAttempts.size > 0)
    throw new Error("Save local answers before updating the app.");
}
