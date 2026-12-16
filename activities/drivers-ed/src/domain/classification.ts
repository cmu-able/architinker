export const categoryLabels = {
  TC: "Technical constraint",
  BC: "Business constraint",
  FR: "Functional requirement",
  QA: "Quality attribute",
};

export type Category = keyof typeof categoryLabels;

export interface ClassificationStage {
  statement: string;
  accepted: readonly Category[];
  defensible: readonly Category[];
  feedback: Record<Category, { rationale: string }>;
  takeaway: string;
}

export function shufflePracticeStages(
  stages: readonly ClassificationStage[],
  random: () => number,
) {
  const order = [...stages];
  for (let index = order.length - 1; index > 0; index--) {
    const selected = Math.floor(random() * (index + 1));
    [order[index], order[selected]] = [order[selected]!, order[index]!];
  }
  return order;
}

export function classificationOutcome(
  stage: ClassificationStage,
  answer: Category,
) {
  if (stage.accepted.includes(answer)) return "Correct";
  if (stage.defensible.includes(answer)) return "Defensible";
  return "Incorrect";
}
