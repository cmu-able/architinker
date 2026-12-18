export const categoryLabels = {
  TC: "Technical constraint",
  BC: "Business constraint",
  FR: "Functional requirement",
  QA: "Quality attribute",
};

export type Category = keyof typeof categoryLabels;

export interface ClassificationStage {
  readonly statement: string;
  readonly additional_context?: string | undefined;
  readonly assumption_explanations?:
    Readonly<Partial<Record<Category, string>>> | undefined;
  readonly accepted: readonly [Category, ...Category[]];
  readonly defensible: readonly Category[];
  readonly feedback: Readonly<Record<Category, { readonly rationale: string }>>;
  readonly takeaway: string;
}

export interface ClassificationQuestion {
  readonly stages: readonly [ClassificationStage, ...ClassificationStage[]];
}

export function shufflePracticeQuestions(
  questions: readonly ClassificationQuestion[],
  random: () => number,
) {
  const order = [...questions];
  for (let index = order.length - 1; index > 0; index--) {
    const selected = Math.floor(random() * (index + 1));
    const current = order[index];
    const drawn = order[selected];
    if (current === undefined || drawn === undefined) {
      throw new RangeError("Shuffle index is outside the practice bank.");
    }
    [order[index], order[selected]] = [drawn, current];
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
