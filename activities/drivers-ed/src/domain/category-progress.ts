import {
  classificationOutcome,
  type Category,
  type ClassificationQuestion,
} from "./classification.ts";
import type { ClassificationOutcome } from "./classification-outcome.ts";
import { deriveEvidence, type LearningAttempt } from "./learning-engine.ts";

export interface CategoryPerformance {
  readonly distinctExamples: number;
  readonly correct: number;
  readonly defensible: number;
  readonly incorrect: number;
  /** Null means there are no eligible examples, rather than zero success. */
  readonly successRate: number | null;
}
export interface CategoryProgressRow {
  readonly category: Category;
  readonly session: CategoryPerformance;
  readonly overall: CategoryPerformance;
}

/** Descriptive first-response statistics, grouped like existing focused practice. */
export function summarizeCategoryProgress(
  bank: readonly ClassificationQuestion[],
  attempts: readonly LearningAttempt[],
  context: { readonly sessionId: string; readonly now: () => number },
): readonly CategoryProgressRow[] {
  const questions = new Map(bank.map((question) => [question.id, question]));
  const responses = new Map(attempts.map((attempt) => [attempt.id, attempt]));
  const entries = deriveEvidence(bank, attempts, context.now()).initial.flatMap(
    (evidence) => {
      const question = questions.get(evidence.questionId);
      const response = responses.get(evidence.attemptId);
      if (!question || !response) return [];
      return [
        {
          categories: question.stages[0].accepted,
          sessionId: response.sessionId,
          first: evidence.first,
          outcome: classificationOutcome(question.stages[0], response.selected),
        },
      ];
    },
  );
  const categories: readonly Category[] = ["BC", "TC", "FR", "QA"];
  return categories.map((category) => {
    const eligible = entries.filter((entry) =>
      entry.categories.includes(category),
    );
    return {
      category,
      session: performance(
        eligible
          .filter((entry) => entry.sessionId === context.sessionId)
          .map(({ outcome }) => outcome),
      ),
      overall: performance(
        eligible.filter((entry) => entry.first).map(({ outcome }) => outcome),
      ),
    };
  });
}

function performance(
  outcomes: readonly ClassificationOutcome[],
): CategoryPerformance {
  const correct = outcomes.filter((outcome) => outcome === "Correct").length;
  const defensible = outcomes.filter(
    (outcome) => outcome === "Defensible",
  ).length;
  return {
    distinctExamples: outcomes.length,
    correct,
    defensible,
    incorrect: outcomes.length - correct - defensible,
    successRate: outcomes.length
      ? (correct + defensible) / outcomes.length
      : null,
  };
}
