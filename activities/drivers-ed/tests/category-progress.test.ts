import assert from "node:assert/strict";
import test from "node:test";
import { summarizeCategoryProgress } from "../src/domain/category-progress.ts";
import type {
  Category,
  ClassificationQuestion,
} from "../src/domain/classification.ts";
import type { LearningAttempt } from "../src/domain/learning-engine.ts";

function question(
  id: string,
  accepted: readonly [Category, ...Category[]],
  defensible: readonly Category[] = [],
): ClassificationQuestion {
  return {
    id,
    revision: 2,
    evidence_version: 1,
    concepts: ["synthetic-distinction"],
    qa_subtypes: [],
    stages: [
      {
        id: "initial",
        statement: "Synthetic requirement.",
        accepted,
        defensible,
        feedback: {
          BC: { rationale: "Business explanation." },
          TC: { rationale: "Technology explanation." },
          FR: { rationale: "Behavior explanation." },
          QA: { rationale: "Quality explanation." },
        },
        takeaway: "Consider what the requirement specifies.",
      },
    ],
  };
}
function attempt(
  questionId: string,
  selected: Category,
  overrides: Partial<LearningAttempt> = {},
): LearningAttempt {
  return {
    id: `${questionId}-current`,
    sessionId: "current",
    questionId,
    revision: 1,
    evidenceVersion: 1,
    stageId: "initial",
    selected,
    occurredAt: "2026-01-02T00:00:00.000Z",
    ...overrides,
  };
}
const bank = [
  question("business", ["BC"]),
  question("technology", ["TC"], ["BC"]),
  question("function", ["FR"]),
  question("quality", ["QA"]),
];
const now = () => Date.UTC(2026, 0, 10);

test("session completion reports correct, justifiable, incorrect, and unpracticed categories", () => {
  const history = [
    attempt("business", "BC"),
    attempt("technology", "BC"),
    attempt("function", "QA"),
  ];
  const rows = summarizeCategoryProgress(bank, history, {
    sessionId: "current",
    now,
  });
  assert.deepEqual(
    rows.map(({ category }) => category),
    ["BC", "TC", "FR", "QA"],
  );
  assert.deepEqual(rows[0]?.session, {
    distinctExamples: 1,
    correct: 1,
    defensible: 0,
    incorrect: 0,
    successRate: 1,
  });
  assert.deepEqual(rows[1]?.session, {
    distinctExamples: 1,
    correct: 0,
    defensible: 1,
    incorrect: 0,
    successRate: 1,
  });
  assert.deepEqual(rows[2]?.session, {
    distinctExamples: 1,
    correct: 0,
    defensible: 0,
    incorrect: 1,
    successRate: 0,
  });
  assert.deepEqual(rows[3]?.session, {
    distinctExamples: 0,
    correct: 0,
    defensible: 0,
    incorrect: 0,
    successRate: null,
  });
  assert.deepEqual(
    rows.map(({ overall }) => overall),
    rows.map(({ session }) => session),
  );
});

test("a later session has its own result but cannot replace the overall first response", () => {
  const history = [
    attempt("technology", "FR", {
      id: "old",
      sessionId: "old",
      occurredAt: "2026-01-01T00:00:00.000Z",
    }),
    attempt("technology", "BC"),
    attempt("technology", "TC", {
      id: "retry",
      occurredAt: "2026-01-02T00:00:01.000Z",
    }),
  ];
  const result = summarizeCategoryProgress(bank, history, {
    sessionId: "current",
    now,
  });
  assert.deepEqual(result[1]?.session, {
    distinctExamples: 1,
    correct: 0,
    defensible: 1,
    incorrect: 0,
    successRate: 1,
  });
  assert.deepEqual(result[1]?.overall, {
    distinctExamples: 1,
    correct: 0,
    defensible: 0,
    incorrect: 1,
    successRate: 0,
  });
  assert.deepEqual(
    result,
    summarizeCategoryProgress(bank, history.toReversed(), {
      sessionId: "current",
      now,
    }),
  );
  assert.equal(history.length, 3);
});

test("contextual stages cannot inflate category examples and accepted categories may overlap", () => {
  const opening = question("ambiguous", ["BC", "TC"]);
  const contextual: ClassificationQuestion = {
    ...opening,
    stages: [
      opening.stages[0],
      { ...opening.stages[0], id: "context", accepted: ["QA"] },
    ],
  };
  const history = [
    attempt("ambiguous", "BC"),
    attempt("ambiguous", "QA", { id: "context", stageId: "context" }),
  ];
  const result = summarizeCategoryProgress([contextual], history, {
    sessionId: "current",
    now,
  });
  assert.equal(result[0]?.session.correct, 1);
  assert.equal(result[1]?.session.correct, 1);
  assert.equal(result[3]?.session.distinctExamples, 0);
  assert.equal(result[3]?.overall.successRate, null);
});

test("only compatible available metadata contributes and empty categories have no percentage", () => {
  const history = [
    attempt("business", "BC"),
    attempt("technology", "TC", { evidenceVersion: 2 }),
    attempt("retired", "FR"),
    attempt("quality", "QA", { occurredAt: "2026-02-01T00:00:00.000Z" }),
  ];
  const result = summarizeCategoryProgress(bank, history, {
    sessionId: "current",
    now,
  });
  assert.equal(result[0]?.overall.correct, 1); // Earlier editorial revision remains compatible.
  assert.equal(result[1]?.overall.distinctExamples, 0);
  assert.equal(result[2]?.overall.distinctExamples, 0);
  assert.equal(result[3]?.overall.distinctExamples, 0);
  const changedBank = bank.map((q) => ({ ...q, evidence_version: 2 }));
  assert.equal(
    summarizeCategoryProgress(changedBank, history, {
      sessionId: "current",
      now,
    })[0]?.overall.distinctExamples,
    0,
  );
  assert.ok(
    summarizeCategoryProgress(bank, [], { sessionId: "current", now }).every(
      (row) =>
        row.session.successRate === null && row.overall.successRate === null,
    ),
  );
});

test("a category rate combines correct and justifiable results with the full evidence count", () => {
  const questions = [
    question("one", ["TC"]),
    question("two", ["TC"], ["BC"]),
    question("three", ["TC"]),
  ];
  const history = [
    attempt("one", "TC"),
    attempt("two", "BC"),
    attempt("three", "QA"),
  ];
  const technology = summarizeCategoryProgress(questions, history, {
    sessionId: "current",
    now,
  })[1];
  assert.deepEqual(technology?.overall, {
    distinctExamples: 3,
    correct: 1,
    defensible: 1,
    incorrect: 1,
    successRate: 2 / 3,
  });
});
