import {
  classificationOutcome,
  type Category,
  type ClassificationQuestion,
} from "./classification.ts";

/** Structural input contract: storage and transport adapters remain outside the domain. */
export interface LearningAttempt {
  readonly id: string;
  readonly sessionId: string;
  readonly questionId: string;
  readonly revision: number;
  readonly evidenceVersion: number;
  readonly stageId: string;
  readonly selected: Category;
  readonly occurredAt: string;
}
export interface ClassificationEvidence {
  readonly attemptId: string;
  readonly questionId: string;
  readonly evidenceVersion: number;
  readonly concepts: readonly string[];
  readonly domain: string | undefined;
  readonly at: number;
  readonly success: boolean;
  readonly first: boolean;
  readonly misconceptions: readonly string[];
}

/** Re-derive only from compatible metadata. Never mutate or discard saved history. */
export function deriveEvidence(
  bank: readonly ClassificationQuestion[],
  attempts: readonly LearningAttempt[],
  now: number,
) {
  const questions = new Map(bank.map((question) => [question.id, question]));
  const firstExamples = new Set<string>();
  const seenResponses = new Set<string>();
  const initial: ClassificationEvidence[] = [];
  const contextual: ClassificationEvidence[] = [];
  const ordered = [...attempts].sort(
    (a, b) =>
      Date.parse(a.occurredAt) - Date.parse(b.occurredAt) ||
      compareIds(a.id, b.id),
  );
  for (const attempt of ordered) {
    const question = questions.get(attempt.questionId);
    const at = Date.parse(attempt.occurredAt);
    if (
      !question ||
      question.evidence_version !== attempt.evidenceVersion ||
      attempt.revision > question.revision ||
      !Number.isFinite(at) ||
      at > now
    )
      continue;
    const stage = question.stages.find(({ id }) => id === attempt.stageId);
    const responseKey = JSON.stringify([
      attempt.sessionId,
      question.id,
      attempt.evidenceVersion,
      attempt.stageId,
    ]);
    if (!stage || seenResponses.has(responseKey)) continue;
    seenResponses.add(responseKey);
    const isInitial = stage.id === question.stages[0].id;
    const exampleKey = JSON.stringify([question.id, attempt.evidenceVersion]);
    const success =
      classificationOutcome(stage, attempt.selected) !== "Incorrect";
    const evidence: ClassificationEvidence = {
      attemptId: attempt.id,
      questionId: question.id,
      evidenceVersion: attempt.evidenceVersion,
      concepts: question.concepts,
      domain: question.domain,
      at,
      success,
      first: isInitial && !firstExamples.has(exampleKey),
      misconceptions: success
        ? []
        : (stage.feedback[attempt.selected].misconceptions ?? []),
    };
    if (isInitial) {
      initial.push(evidence);
      firstExamples.add(exampleKey);
    } else contextual.push(evidence);
  }
  return { initial, contextual };
}

function compareIds(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}
