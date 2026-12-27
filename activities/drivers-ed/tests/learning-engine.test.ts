import { pilotLearningConfiguration } from "../../../content/drivers-ed/learning.ts";
import assert from "node:assert/strict";
import test from "node:test";
import {
  deriveEvidence,
  evaluateLearning,
  recommendQuestion,
  lastAnsweredQuestionId,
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

test("due reviews advance from actual review time, retries cannot inflate or postpone evidence", () => {
  const run = (history: LearningAttempt[], day: number) =>
    evaluateLearning([question], history, {
      now: () => Date.UTC(2026, 0, 1 + day),
      seed: 3,
      configuration: pilotLearningConfiguration,
    });
  const history = [attempt("a", 0), attempt("retry", 0), attempt("late", 40)];
  const first = run(history, 0).reviews[0];
  assert.equal(first?.dueAt, Date.UTC(2026, 0, 2));
  const late = run(history, 40).reviews[0];
  assert.equal(late?.intervalIndex, 1);
  assert.equal(late?.dueAt, Date.UTC(2026, 0, 44));
  assert.equal(run(history, 90).reviews[0]?.intervalIndex, 1);
  assert.equal(run(history, 90).concepts[0]?.distinctExamples, 1);
  const failed = run(
    [...history, attempt("failure", 41, "FR"), attempt("retry-success", 41)],
    41,
  ).reviews[0];
  assert.equal(failed?.intervalIndex, 0);
  assert.equal(failed?.dueAt, Date.UTC(2026, 0, 43));
});

const masteryBank = Array.from({ length: 5 }, (_, index) => ({
  ...question,
  id: `example-${index}`,
  domain: index % 2 ? "health" : "commerce",
}));
function masteryAttempt(
  id: string,
  day: number,
  index: number,
  selected: LearningAttempt["selected"] = "TC",
) {
  return attempt(id, day, selected, { questionId: `example-${index}` });
}
const firstExamples = masteryBank.map((_, index) =>
  masteryAttempt(`first-${index}`, 0, index, index === 4 ? "FR" : "TC"),
);

test("simultaneous due-review failures remain in the latest accuracy window", () => {
  const bank = Array.from({ length: 7 }, (_, index) => ({
    ...question,
    id: `simultaneous-${index}`,
    domain: index % 2 ? "health" : "commerce",
  }));
  const first = bank.map((q, index) =>
    attempt(`first-${index}`, 0, "TC", { questionId: q.id }),
  );
  const reviews = bank.map((q, index) =>
    attempt(
      `review-${String.fromCharCode(97 + index)}`,
      7,
      index < 5 ? "TC" : "FR",
      { questionId: q.id },
    ),
  );
  const context = {
    now: () => Date.UTC(2026, 0, 10),
    seed: 0,
    configuration: pilotLearningConfiguration,
  };
  const result = evaluateLearning(bank, [...first, ...reviews], context);
  assert.equal(result.concepts[0]?.recentAccuracy, 0.6);
  assert.equal(result.concepts[0]?.level, "developing");
  assert.deepEqual(
    result,
    evaluateLearning(bank, [...reviews, ...first].toReversed(), context),
  );
});

test("same-timestamp due successes after a failure follow the attempt-ID replay order", () => {
  const first = masteryBank.map((q, index) =>
    attempt(`first-${index}`, 0, "TC", { questionId: q.id }),
  );
  const history = [
    ...first,
    masteryAttempt("review-a", 7, 0, "FR"),
    masteryAttempt("review-b", 7, 1),
    masteryAttempt("review-c", 7, 2),
  ];
  const context = {
    now: () => Date.UTC(2026, 0, 10),
    seed: 0,
    configuration: pilotLearningConfiguration,
  };
  const result = evaluateLearning(masteryBank, history, context);
  assert.equal(result.concepts[0]?.recentAccuracy, 0.8);
  assert.equal(result.concepts[0]?.successfulReviewQuestions, 2);
  assert.equal(result.concepts[0]?.level, "established");
  assert.deepEqual(
    result,
    evaluateLearning(masteryBank, history.toReversed(), context),
  );
});

test("four first examples can be proficient; five require 80%; reviews establish retention across domains", () => {
  const context = {
    now: () => Date.UTC(2026, 0, 10),
    seed: 2,
    configuration: pilotLearningConfiguration,
  };
  const four = evaluateLearning(
    masteryBank,
    firstExamples.slice(0, 4),
    context,
  );
  assert.equal(four.concepts[0]?.level, "proficient");
  const reviews = [
    masteryAttempt("review-0", 7, 0),
    masteryAttempt("review-1", 7, 1),
  ];
  const established = evaluateLearning(
    masteryBank,
    [...firstExamples, ...reviews],
    context,
  );
  assert.equal(established.concepts[0]?.level, "established");
  assert.equal(established.concepts[0]?.firstAttemptAccuracy, 0.8);
  assert.equal(established.concepts[1]?.distinctExamples, 5);
  const oneDomain = evaluateLearning(
    masteryBank.map((q) => ({ ...q, domain: "commerce" })),
    [...firstExamples, ...reviews],
    context,
  );
  assert.equal(oneDomain.concepts[0]?.level, "proficient");
  const early = evaluateLearning(
    masteryBank,
    [...firstExamples, masteryAttempt("r0", 1, 0), masteryAttempt("r1", 1, 1)],
    context,
  );
  assert.equal(early.concepts[0]?.level, "proficient");
});

test("absence never reduces mastery; qualifying failures regress it and quick retries cannot repair it", () => {
  const history = [
    ...firstExamples,
    masteryAttempt("r0", 7, 0),
    masteryAttempt("r1", 7, 1),
  ];
  const run = (attempts: LearningAttempt[], day: number) =>
    evaluateLearning(masteryBank, attempts, {
      now: () => Date.UTC(2026, 0, 1 + day),
      seed: 0,
      configuration: pilotLearningConfiguration,
    });
  assert.deepEqual(run(history, 8).concepts, run(history, 100).concepts);
  const failed = [...history, masteryAttempt("failure", 11, 0, "FR")];
  assert.equal(run(failed, 12).concepts[0]?.level, "developing");
  assert.equal(
    run([...failed, masteryAttempt("quick-retry", 11, 0)], 12).concepts[0]
      ?.level,
    "developing",
  );
});

test("versioned configurations recompute from history and missing domains cannot establish breadth", () => {
  const history = [
    ...firstExamples,
    masteryAttempt("r0", 7, 0),
    masteryAttempt("r1", 7, 1),
  ];
  const context = {
    now: () => Date.UTC(2026, 0, 20),
    seed: 0,
    configuration: pilotLearningConfiguration,
  };
  const unknownDomains = masteryBank.map((q) => ({ ...q, domain: undefined }));
  assert.equal(
    evaluateLearning(unknownDomains, history, context).concepts[0]?.level,
    "proficient",
  );
  const result = evaluateLearning(masteryBank, history, {
    ...context,
    configuration: {
      ...pilotLearningConfiguration,
      version: "synthetic-stricter/2",
      minimumExamples: 6,
    },
  });
  assert.equal(result.configurationVersion, "synthetic-stricter/2");
  assert.equal(result.concepts[0]?.level, "developing");
  assert.equal(
    evaluateLearning(
      masteryBank.map((q) => ({ ...q, evidence_version: 2 })),
      history,
      context,
    ).concepts[0]?.distinctExamples,
    0,
  );
});

test("last answered question uses timestamp and attempt-ID order across history sources", () => {
  const history = [
    attempt("z-old", 0, "TC", { questionId: "earlier" }),
    attempt("a-new", 1, "TC", { questionId: "second" }),
    attempt("b-new", 1, "TC", { questionId: "last" }),
  ];
  assert.equal(lastAnsweredQuestionId(history), "last");
  assert.equal(lastAnsweredQuestionId(history.toReversed()), "last");
  assert.equal(lastAnsweredQuestionId([]), undefined);
  assert.equal(history[0]?.id, "z-old");
});

test("seeded adaptive selection mixes overdue and unseen items while respecting filters and exclusions", () => {
  const bank: readonly ClassificationQuestion[] = [
    ...masteryBank,
    { ...question, id: "fresh", concepts: ["new-concept"] },
  ];
  const history = [masteryAttempt("old", 0, 0)];
  const context = {
    now: () => Date.UTC(2026, 1, 1),
    seed: 17,
    configuration: pilotLearningConfiguration,
  };
  const due = recommendQuestion(bank, history, context, { slot: 0 });
  assert.equal(due?.question.id, "example-0");
  assert.equal(due?.reason.kind, "due-review");
  const fresh = recommendQuestion(bank, history, context, { slot: 1 });
  assert.notEqual(fresh?.question.id, "example-0");
  assert.deepEqual(
    fresh,
    recommendQuestion(bank.toReversed(), history, context, { slot: 1 }),
  );
  const focused = recommendQuestion(bank, history, context, {
    slot: 0,
    focus: "concept:new-concept",
  });
  assert.equal(focused?.question.id, "fresh");
  assert.equal(
    recommendQuestion(bank, history, context, {
      slot: 0,
      excludeIds: bank.map(({ id }) => id),
    }),
    undefined,
  );
  assert.notEqual(
    recommendQuestion(bank, history, context, {
      slot: 0,
      lastQuestionId: "example-0",
    })?.question.id,
    "example-0",
  );
});

test("only answer-specific error tags target misconception contrasts", () => {
  const bank: readonly ClassificationQuestion[] = [
    question,
    { ...question, id: "contrast" },
    {
      ...question,
      id: "unrelated",
      stages: [
        {
          ...question.stages[0],
          feedback: {
            ...question.stages[0].feedback,
            FR: { rationale: "Other." },
          },
        },
      ],
    },
  ];
  const context = {
    now: () => Date.UTC(2026, 0, 1),
    seed: 0,
    configuration: pilotLearningConfiguration,
  };
  const recommendation = recommendQuestion(
    bank,
    [attempt("error", 0, "FR")],
    context,
    { slot: 1, lastQuestionId: question.id },
  );
  assert.equal(recommendation?.question.id, "contrast");
  assert.equal(recommendation?.reason.kind, "misconception");
  assert.notEqual(
    recommendQuestion(bank, [attempt("ok", 0, "TC")], context, {
      slot: 1,
      lastQuestionId: question.id,
    })?.reason.kind,
    "misconception",
  );
});

test("review intervals cap at thirty days and an early failure cannot postpone an overdue item", () => {
  const history = [
    attempt("a", 0),
    attempt("b", 1),
    attempt("c", 4),
    attempt("d", 11),
    attempt("e", 25),
    attempt("f", 55),
  ];
  const context = {
    now: () => Date.UTC(2026, 0, 100),
    seed: 0,
    configuration: pilotLearningConfiguration,
  };
  const schedule = evaluateLearning([question], history, context).reviews[0];
  assert.equal(schedule?.intervalIndex, 4);
  assert.equal(schedule?.dueAt, Date.UTC(2026, 0, 86));
  const failure = evaluateLearning(
    [question],
    [...history, attempt("failure", 56, "FR")],
    context,
  ).reviews[0];
  assert.equal(failure?.dueAt, Date.UTC(2026, 0, 58));
  assert.equal(failure?.intervalIndex, 0);
});

test("contextual mistakes can target practice without adding transfer or review credit", () => {
  const contextual = question.stages[1];
  assert.ok(contextual);
  const bank: readonly ClassificationQuestion[] = [
    {
      ...question,
      stages: [
        question.stages[0],
        {
          ...contextual,
          feedback: {
            ...contextual.feedback,
            QA: {
              rationale: "Not a quality requirement.",
              misconceptions: ["contextual-confusion"],
            },
          },
        },
      ],
    },
    {
      ...question,
      id: "context-contrast",
      stages: [
        {
          ...question.stages[0],
          feedback: {
            ...question.stages[0].feedback,
            FR: {
              rationale: "Constraint.",
              misconceptions: ["contextual-confusion"],
            },
          },
        },
      ],
    },
    { ...question, id: "unrelated" },
  ];
  const history = [
    attempt("initial", 0),
    attempt("context-error", 0, "QA", {
      sessionId: "initial",
      stageId: "context",
    }),
  ];
  const context = {
    now: () => Date.UTC(2026, 0, 1),
    seed: 0,
    configuration: pilotLearningConfiguration,
  };
  const recommendation = recommendQuestion(bank, history, context, {
    slot: 1,
    lastQuestionId: question.id,
  });
  assert.equal(recommendation?.question.id, "context-contrast");
  assert.equal(recommendation?.reason.kind, "misconception");
  const learning = evaluateLearning(bank, history, context);
  assert.equal(learning.concepts[0]?.distinctExamples, 1);
  assert.equal(learning.reviews[0]?.intervalIndex, 0);
});
