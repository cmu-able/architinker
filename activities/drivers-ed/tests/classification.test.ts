import assert from "node:assert/strict";
import test from "node:test";
import {
  classificationOutcome,
  shufflePracticeStages,
  type ClassificationStage,
} from "../src/domain/classification.ts";

const cancellationRule = {
  statement: "Reservations may be canceled only before departure.",
  accepted: ["FR"],
  defensible: ["BC"],
  feedback: {
    TC: { rationale: "The statement leaves the implementation open." },
    BC: {
      rationale: "Without more context, this could be an operator policy.",
    },
    FR: { rationale: "The cutoff governs when cancellation is permitted." },
    QA: { rationale: "The cutoff defines a rule for cancellation." },
  },
  takeaway: "A rule the system must enforce describes required behavior.",
} satisfies ClassificationStage;

test("distinguishes accepted, defensible, and incorrect classifications", () => {
  assert.equal(classificationOutcome(cancellationRule, "FR"), "Correct");
  assert.equal(classificationOutcome(cancellationRule, "BC"), "Defensible");
  assert.equal(classificationOutcome(cancellationRule, "TC"), "Incorrect");
  assert.equal(classificationOutcome(cancellationRule, "QA"), "Incorrect");
});

test("shuffles all questions once while preserving the input bank", () => {
  const statements = ["Cancel a booking", "List departures", "Issue a refund"];
  const bank = Object.freeze(
    statements.map((statement) => ({ ...cancellationRule, statement })),
  );

  const shuffled = shufflePracticeStages(bank, () => 0);
  const otherOrder = shufflePracticeStages(bank, () => 0.999999);

  assert.deepEqual(
    shuffled,
    shufflePracticeStages(bank, () => 0),
  );
  assert.notDeepEqual(shuffled, otherOrder);
  for (const order of [shuffled, otherOrder]) {
    assert.notEqual(order, bank);
    assert.deepEqual(
      order.map((question) => question.statement).sort(),
      [...statements].sort(),
    );
  }
  assert.deepEqual(
    bank.map((question) => question.statement),
    statements,
  );
});

test("handles empty and single-question banks without drawing randomness", () => {
  const unexpectedDraw = () => assert.fail("No swap is needed");
  const singleton = Object.freeze([cancellationRule]);

  assert.deepEqual(shufflePracticeStages([], unexpectedDraw), []);
  const shuffled = shufflePracticeStages(singleton, unexpectedDraw);
  assert.deepEqual(shuffled, [cancellationRule]);
  assert.notEqual(shuffled, singleton);
});
