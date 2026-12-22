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

test("all 1024 category membership assignments match the outcome table", () => {
  const categories = ["TC", "BC", "FR", "QA"] as const;
  for (let acceptedMask = 0; acceptedMask < 16; acceptedMask++) {
    for (let defensibleMask = 0; defensibleMask < 16; defensibleMask++) {
      const accepted = categories.filter((_, bit) => acceptedMask & (1 << bit));
      const defensible = categories.filter(
        (_, bit) => defensibleMask & (1 << bit),
      );
      const expected = new Map<Category, string>(
        categories.map((category) => [category, "Incorrect"]),
      );
      for (const category of defensible) expected.set(category, "Defensible");
      for (const category of accepted) expected.set(category, "Correct");
      for (const answer of categories) {
        assert.equal(
          provenOutcome({ accepted, defensible }, answer),
          expected.get(answer),
          `accepted=${acceptedMask}, defensible=${defensibleMask}, answer=${answer}`,
        );
      }
    }
  }
});
