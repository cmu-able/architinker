import {
  classificationOutcome as evaluateClassificationOutcome,
  type Category,
  type ClassificationAnswers,
  type ClassificationOutcome,
} from "./classification-outcome.ts";

export type { Category } from "./classification-outcome.ts";

export const categoryLabels = {
  TC: "Technical constraint",
  BC: "Business constraint",
  FR: "Functional requirement",
  QA: "Quality attribute",
} satisfies Record<Category, string>;

export interface ClassificationStage extends ClassificationAnswers {
  readonly id: string;
  readonly statement: string;
  readonly instructorReportUrl?: string | undefined;
  readonly additional_context?: string | undefined;
  readonly assumption_explanations?:
    Readonly<Partial<Record<Category, string>>> | undefined;
  readonly accepted: readonly [Category, ...Category[]];
  readonly defensible: readonly Category[];
  readonly feedback: Readonly<
    Record<
      Category,
      {
        readonly rationale: string;
        readonly misconceptions?: readonly string[] | undefined;
      }
    >
  >;
  readonly takeaway: string;
}

export interface ClassificationQuestion {
  readonly id: string;
  readonly revision: number;
  readonly evidence_version: number;
  // Optional for pre-M4 saved sessions; missing domains cannot establish breadth.
  readonly domain?: string | undefined;
  readonly stages: readonly [ClassificationStage, ...ClassificationStage[]];
  readonly concepts: readonly string[];
  readonly qa_subtypes: readonly string[];
}

// Keep the activity-facing stage contract and the exact proven function.
export const classificationOutcome: (
  stage: ClassificationStage,
  answer: Category,
) => ClassificationOutcome = evaluateClassificationOutcome;

export function openingQualitySubtypes(question: ClassificationQuestion) {
  return question.stages[0].accepted.includes("QA") ? question.qa_subtypes : [];
}

export function matchesPracticeFocus(
  question: ClassificationQuestion,
  focus: string,
) {
  return (
    question.stages[0].accepted.some(
      (category) => focus === `classification:${category}`,
    ) ||
    question.concepts.some((concept) => focus === `concept:${concept}`) ||
    openingQualitySubtypes(question).some(
      (subtype) => focus === `qa-subtype:${subtype}`,
    )
  );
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
