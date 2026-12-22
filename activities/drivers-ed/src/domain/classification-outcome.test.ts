import {
  classificationOutcome,
  type Category,
  type ClassificationOutcome,
} from "./classification-outcome.ts";

// These singleton parameters make LemmaScript declare Category before the
// imported record that uses it. The runtime harness supplies these exact labels.

// pdd_spot: An accepted answer is Correct.
//@ requires answer === "FR"
//@ ensures \result === "Correct"
export function spotAccepted(answer: Category): ClassificationOutcome {
  const bc: Category = "BC";
  return classificationOutcome(
    { accepted: [answer], defensible: [bc] },
    answer,
  );
}

// pdd_spot: Membership is not limited to the first accepted label.
//@ requires answer === "QA"
//@ ensures \result === "Correct"
export function spotLaterAccepted(answer: Category): ClassificationOutcome {
  const tc: Category = "TC";
  return classificationOutcome(
    { accepted: [tc, answer], defensible: [] },
    answer,
  );
}

// pdd_spot: Membership is not limited to the first defensible label.
//@ requires answer === "BC"
//@ ensures \result === "Defensible"
export function spotLaterDefensible(answer: Category): ClassificationOutcome {
  const tc: Category = "TC";
  const fr: Category = "FR";
  return classificationOutcome(
    { accepted: [tc], defensible: [fr, answer] },
    answer,
  );
}

// pdd_spot: An answer absent from both lists is Incorrect.
//@ requires answer === "TC"
//@ ensures \result === "Incorrect"
export function spotIncorrect(answer: Category): ClassificationOutcome {
  const fr: Category = "FR";
  const bc: Category = "BC";
  return classificationOutcome({ accepted: [fr], defensible: [bc] }, answer);
}

// pdd_spot: Accepted membership takes precedence on overlapping inputs.
//@ requires answer === "FR"
//@ ensures \result === "Correct"
export function spotAcceptedPrecedence(
  answer: Category,
): ClassificationOutcome {
  return classificationOutcome(
    { accepted: [answer], defensible: [answer] },
    answer,
  );
}

// pdd_spot: The decision rule is total even when both lists are empty.
//@ requires answer === "QA"
//@ ensures \result === "Incorrect"
export function spotEmptyChoices(answer: Category): ClassificationOutcome {
  return classificationOutcome({ accepted: [], defensible: [] }, answer);
}

// pdd_refute: An accepted answer cannot be Incorrect.
//@ skip
//@ requires answer === "FR"
//@ ensures \result === "Incorrect"
export function refuteAccepted(answer: Category): ClassificationOutcome {
  const bc: Category = "BC";
  return classificationOutcome(
    { accepted: [answer], defensible: [bc] },
    answer,
  );
}

// pdd_refute: Empty choices cannot be Defensible.
//@ skip
//@ requires answer === "QA"
//@ ensures \result === "Defensible"
export function refuteEmptyChoices(answer: Category): ClassificationOutcome {
  return classificationOutcome({ accepted: [], defensible: [] }, answer);
}
