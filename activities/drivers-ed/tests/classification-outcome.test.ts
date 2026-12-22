import assert from "node:assert/strict";
import test from "node:test";
import { classificationOutcome } from "../src/domain/classification.ts";
import {
  classificationOutcome as provenOutcome,
  type Category,
} from "../src/domain/classification-outcome.ts";
import {
  spotAccepted,
  spotLaterAccepted,
  spotLaterDefensible,
  spotIncorrect,
  spotAcceptedPrecedence,
  spotEmptyChoices,
} from "../src/domain/classification-outcome.test.ts";

test("the activity uses the specified classification function and its examples", () => {
  assert.equal(classificationOutcome, provenOutcome);
  assert.equal(spotAccepted("FR"), "Correct");
  assert.equal(spotLaterAccepted("QA"), "Correct");
  assert.equal(spotLaterDefensible("BC"), "Defensible");
  assert.equal(spotIncorrect("TC"), "Incorrect");
  assert.equal(spotAcceptedPrecedence("FR"), "Correct");
  assert.equal(spotEmptyChoices("QA"), "Incorrect");
});

test("classification leaves frozen answer lists unchanged", () => {
  const stage = Object.freeze({
    accepted: Object.freeze(["FR", "QA"] satisfies Category[]),
    defensible: Object.freeze(["BC"] satisfies Category[]),
  });
  const before = structuredClone(stage);
  for (const answer of ["TC", "BC", "FR", "QA"] satisfies Category[]) {
    provenOutcome(stage, answer);
  }
  assert.deepEqual(stage, before);
});
