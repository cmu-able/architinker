// Pilot policy is content-owned; the activity injects it into the pure engine.
const reviewDays: readonly [number, ...number[]] = [1, 3, 7, 14, 30];

export const pilotLearningConfiguration = {
  version: "drivers-ed-pilot/1",
  reviewDays,
  minimumExamples: 4,
  accuracyWindow: 5,
  minimumAccuracy: 0.8,
  establishedReviewQuestions: 2,
  establishedDomains: 2,
  establishedDays: 7,
};
