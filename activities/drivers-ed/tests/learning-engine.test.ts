import assert from "node:assert/strict";
import test from "node:test";
import {
  deriveEvidence,
  type LearningAttempt,
} from "../src/domain/learning-engine.ts";
import type { ClassificationQuestion } from "../src/domain/classification.ts";

export const question: ClassificationQuestion = {
  id: "synthetic-technology",
  revision: 2,
  evidence_version: 1,
  domain: "commerce",
  concepts: ["technology-vs-quality", "constraint-vs-behavior"],
  qa_subtypes: [],
  stages: [
    {
      id: "initial",
      statement: "Use PostgreSQL.",
      accepted: ["TC"],
      defensible: ["BC"],
      feedback: {
        TC: { rationale: "Mandate." },
        BC: { rationale: "Policy." },
        FR: {
          rationale: "Not behavior.",
          misconceptions: ["technology-is-function"],
        },
        QA: { rationale: "Not quality." },
      },
      takeaway: "A technology mandate constrains implementation.",
    },
    {
      id: "context",
      statement: "The system must save orders.",
      accepted: ["FR"],
      defensible: [],
      feedback: {
        TC: { rationale: "Behavior." },
        BC: { rationale: "Behavior." },
        FR: { rationale: "Behavior." },
        QA: { rationale: "Behavior." },
      },
      takeaway: "Required behavior is functional.",
    },
  ],
};
export function attempt(
  id: string,
  day: number,
  selected: LearningAttempt["selected"] = "TC",
  overrides: Partial<LearningAttempt> = {},
): LearningAttempt {
  return {
    id,
    sessionId: id,
    questionId: question.id,
    revision: 1,
    evidenceVersion: 1,
    stageId: "initial",
    selected,
    occurredAt: new Date(Date.UTC(2026, 0, 1 + day)).toISOString(),
    ...overrides,
  };
}

test("first response is one distinct example per concept; contextual responses stay separate", () => {
  const history = [
    attempt("a", 0, "BC"),
    attempt("context", 0, "TC", { sessionId: "a", stageId: "context" }),
    attempt("retry", 0, "TC"),
  ];
  const evidence = deriveEvidence([question], history, Date.UTC(2026, 0, 2));
  assert.equal(evidence.initial.length, 2);
  assert.equal(evidence.initial[0]?.success, true);
  assert.equal(evidence.initial[0]?.first, true);
  assert.equal(evidence.initial[1]?.first, false);
  assert.equal(evidence.contextual.length, 1);
  assert.equal(evidence.contextual[0]?.success, false);
  assert.deepEqual(evidence.initial[0]?.concepts, [
    "technology-vs-quality",
    "constraint-vs-behavior",
  ]);
});

test("editorial revisions retain evidence, substantive changes and unavailable questions do not", () => {
  const history = [
    attempt("editorial", 0),
    attempt("substantive", 1, "TC", { evidenceVersion: 2 }),
    attempt("missing", 2, "TC", { questionId: "retired" }),
    attempt("future", 10),
  ];
  assert.deepEqual(
    deriveEvidence([question], history, Date.UTC(2026, 0, 5)).initial.map(
      ({ attemptId }) => attemptId,
    ),
    ["editorial"],
  );
  assert.deepEqual(
    deriveEvidence(
      [{ ...question, evidence_version: 2 }],
      history,
      Date.UTC(2026, 0, 5),
    ).initial.map(({ attemptId }) => attemptId),
    ["substantive"],
  );
  assert.equal(history.length, 4);
});

test("replaying a session response cannot add evidence and input order cannot change results", () => {
  const history = [
    attempt("a", 0, "FR"),
    attempt("b", 1, "TC", { sessionId: "a" }),
    attempt("c", 2),
  ];
  const result = deriveEvidence([question], history, Date.UTC(2026, 0, 5));
  assert.equal(result.initial.length, 2);
  assert.deepEqual(result.initial[0]?.misconceptions, [
    "technology-is-function",
  ]);
  assert.deepEqual(
    result,
    deriveEvidence([question], history.toReversed(), Date.UTC(2026, 0, 5)),
  );
});
