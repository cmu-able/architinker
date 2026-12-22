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
  feedback: z.record(category, z.object({ rationale: z.string() })),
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
export const savedSessionSchema = z.object({
  format: z.literal(1),
  sessionId: z.string().min(1),
  bankVersion: z.string().min(1),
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
  z.infer<typeof savedSessionSchema>,
  "bankOrder"
> & {
  bankOrder: readonly ClassificationQuestion[];
};
export type SavedAttempt = {
  id: string;
  sessionId: string;
  bankVersion: string;
  questionId: string;
  revision: number;
  evidenceVersion: number;
  stageId: string;
  selected: z.infer<typeof category>;
  occurredAt: string;
};

const databaseName = "architinker-drivers-ed";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("sessions");
      request.result.createObjectStore("attempts", { keyPath: "id" });
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () =>
      reject(
        new Error("Close other ArchiTinker tabs to update local storage."),
      );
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

// Snapshot and attempt share one transaction: neither can survive alone.
let pendingWrite: Promise<void> = Promise.resolve();

export function saveSession(value: SavedSession): Promise<void> {
  const snapshot = savedSessionSchema.parse(value);
  const write = pendingWrite
    .catch(() => {})
    .then(() => persistSession(snapshot));
  pendingWrite = write;
  return write;
}

async function persistSession(value: SavedSession): Promise<void> {
  const snapshot = savedSessionSchema.parse(value);
  const db = await openDatabase();
  try {
    const transaction = db.transaction(["sessions", "attempts"], "readwrite");
    const done = completed(transaction);
    transaction.objectStore("sessions").put(snapshot, "current");
    if (snapshot.practice.phase === "feedback") {
      const { practice } = snapshot;
      const practiceOrder = snapshot.bankOrder.filter((question) => {
        const focus =
          snapshot.mode === "guided"
            ? `concept:${snapshot.guide[snapshot.guidedIndex]?.id}`
            : snapshot.mode === "focused"
              ? snapshot.focus
              : "";
        return !focus || matchesPracticeFocus(question, focus);
      });
      const question = practiceOrder[practice.index];
      const stage = question?.stages[practice.stageIndex];
      if (!question || !stage) {
        transaction.abort();
        await done;
        return;
      }
      const attempt: SavedAttempt = {
        id: `${snapshot.sessionId}:${question.id}:${stage.id}`,
        sessionId: snapshot.sessionId,
        bankVersion: snapshot.bankVersion,
        questionId: question.id,
        revision: question.revision,
        evidenceVersion: question.evidence_version,
        stageId: stage.id,
        selected: practice.answer,
        occurredAt: new Date().toISOString(),
      };
      const attempts = transaction.objectStore("attempts");
      const existing = attempts.get(attempt.id);
      existing.onsuccess = () => {
        if (existing.result === undefined) attempts.add(attempt);
      };
    }
    await done;
  } finally {
    db.close();
  }
}
