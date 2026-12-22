export type Category = "TC" | "BC" | "FR" | "QA";

export type ClassificationOutcome = "Correct" | "Defensible" | "Incorrect";

export interface ClassificationAnswers {
  readonly accepted: readonly Category[];
  readonly defensible: readonly Category[];
}

// Accepted answers are Correct, including when also listed as defensible.
//@ ensures (\result === "Correct") <==> stage.accepted.includes(answer)
// Only unaccepted defensible answers are Defensible.
//@ ensures (\result === "Defensible") <==> (!stage.accepted.includes(answer) && stage.defensible.includes(answer))
// Answers in neither list are Incorrect.
//@ ensures (\result === "Incorrect") <==> (!stage.accepted.includes(answer) && !stage.defensible.includes(answer))
export function classificationOutcome(
  stage: ClassificationAnswers,
  answer: Category,
): ClassificationOutcome {
  if (stage.accepted.includes(answer)) return "Correct";
  if (stage.defensible.includes(answer)) return "Defensible";
  return "Incorrect";
}
