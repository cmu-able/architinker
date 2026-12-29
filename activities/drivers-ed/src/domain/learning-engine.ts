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

/** The same total order used to replay simultaneous responses. */
function compareEvidence(a: ClassificationEvidence, b: ClassificationEvidence) {
  return a.at - b.at || compareIds(a.attemptId, b.attemptId);
}

function compareIds(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}

export const learningAlgorithmVersion = "drivers-ed-learning/1";
export const dayMilliseconds = 86_400_000;
export interface LearningConfiguration {
  readonly version: string;
  readonly reviewDays: readonly [number, ...number[]];
  readonly minimumExamples: number;
  readonly accuracyWindow: number;
  readonly minimumAccuracy: number;
  readonly establishedReviewQuestions: number;
  readonly establishedDomains: number;
  readonly establishedDays: number;
}
export const pilotLearningConfiguration: LearningConfiguration = {
  version: "drivers-ed-pilot/1",
  reviewDays: [1, 3, 7, 14, 30],
  minimumExamples: 4,
  accuracyWindow: 5,
  minimumAccuracy: 0.8,
  establishedReviewQuestions: 2,
  establishedDomains: 2,
  establishedDays: 7,
};
export interface LearningContext {
  readonly now: () => number;
  readonly seed: number;
  readonly configuration?: LearningConfiguration;
}
export interface ReviewSchedule {
  readonly questionId: string;
  readonly evidenceVersion: number;
  readonly intervalIndex: number;
  readonly dueAt: number;
}
export type MasteryLevel =
  "unexplored" | "developing" | "proficient" | "established";
export interface ConceptMastery {
  readonly concept: string;
  readonly level: MasteryLevel;
  readonly distinctExamples: number;
  readonly firstAttemptAccuracy: number;
  readonly recentAccuracy: number;
  readonly successfulReviewQuestions: number;
  readonly successfulDomains: number;
  readonly reason: string;
}

/** Replay immutable compatible history; absence changes due status, never mastery. */
export function evaluateLearning(
  bank: readonly ClassificationQuestion[],
  attempts: readonly LearningAttempt[],
  context: LearningContext,
) {
  const configuration = context.configuration ?? pilotLearningConfiguration;
  const evidence = deriveEvidence(bank, attempts, context.now());
  const schedules = new Map<string, ReviewSchedule>();
  const qualifying: ClassificationEvidence[] = [];
  const successfulReviews: ClassificationEvidence[] = [];
  for (const response of evidence.initial) {
    const previous = schedules.get(response.questionId);
    let intervalIndex = previous?.intervalIndex ?? 0;
    let dueAt = previous?.dueAt ?? response.at;
    if (!previous || response.at >= previous.dueAt) {
      qualifying.push(response);
      if (previous && response.success) {
        intervalIndex = Math.min(
          intervalIndex + 1,
          configuration.reviewDays.length - 1,
        );
        successfulReviews.push(response);
      } else intervalIndex = 0;
      dueAt =
        response.at +
        (configuration.reviewDays[intervalIndex] ??
          configuration.reviewDays[0]) *
          dayMilliseconds;
    } else if (!response.success) {
      intervalIndex = 0;
      dueAt = Math.min(
        dueAt,
        response.at + configuration.reviewDays[0] * dayMilliseconds,
      );
    }
    schedules.set(response.questionId, {
      questionId: response.questionId,
      evidenceVersion: response.evidenceVersion,
      intervalIndex,
      dueAt,
    });
  }
  const concepts = [...new Set(bank.flatMap((question) => question.concepts))]
    .sort()
    .map((concept): ConceptMastery => {
      const initial = evidence.initial.filter(
        (response) => response.first && response.concepts.includes(concept),
      );
      const responses = qualifying.filter((response) =>
        response.concepts.includes(concept),
      );
      const latest = new Map<string, ClassificationEvidence>();
      for (const response of responses)
        latest.set(response.questionId, response);
      const recent = [...latest.values()]
        .sort((a, b) => compareEvidence(b, a))
        .slice(0, configuration.accuracyWindow);
      const firstAttemptAccuracy = accuracy(
        initial.slice(-configuration.accuracyWindow),
      );
      const recentAccuracy = accuracy(recent);
      const lastFailure = responses
        .filter((response) => !response.success)
        .at(-1);
      const reviews = successfulReviews.filter(
        (response) =>
          response.concepts.includes(concept) &&
          (!lastFailure || compareEvidence(response, lastFailure) > 0),
      );
      const successfulReviewQuestions = new Set(
        reviews.map((response) => response.questionId),
      ).size;
      const successfulDomains = new Set(
        responses
          .filter((response) => response.success && response.domain)
          .map((response) => response.domain),
      ).size;
      const initialAt = initial[0]?.at;
      const enoughTime =
        initialAt !== undefined &&
        reviews.some(
          (response) =>
            response.at - initialAt >=
            configuration.establishedDays * dayMilliseconds,
        );
      let level: MasteryLevel =
        initial.length < 2 ? "unexplored" : "developing";
      if (
        initial.length >= configuration.minimumExamples &&
        firstAttemptAccuracy >= configuration.minimumAccuracy &&
        recentAccuracy >= configuration.minimumAccuracy
      ) {
        level =
          successfulReviewQuestions >=
            configuration.establishedReviewQuestions &&
          successfulDomains >= configuration.establishedDomains &&
          enoughTime
            ? "established"
            : "proficient";
      }
      const reason =
        level === "unexplored"
          ? "Try more distinct examples to explore this concept."
          : level === "developing"
            ? "Build consistent success on distinct examples and due reviews."
            : level === "proficient"
              ? "Consistent classification; spaced reviews across questions and domains can establish retention."
              : "Successful spaced reviews and distinct examples show sustained evidence across domains.";
      return {
        concept,
        level,
        distinctExamples: initial.length,
        firstAttemptAccuracy,
        recentAccuracy,
        successfulReviewQuestions,
        successfulDomains,
        reason,
      };
    });
  return {
    algorithmVersion: learningAlgorithmVersion,
    configurationVersion: configuration.version,
    evidence,
    concepts,
    reviews: [...schedules.values()],
  };
}

function accuracy(responses: readonly ClassificationEvidence[]) {
  return responses.length
    ? responses.filter((response) => response.success).length / responses.length
    : 0;
}
