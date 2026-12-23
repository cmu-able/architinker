-- This intentionally false claim is checked separately and must fail.
-- It matches refuteAccepted in the TypeScript examples.
import «classification-outcome.test.types»

example : classificationOutcome
    { accepted := #[Category.FR], defensible := #[Category.BC] } Category.FR =
    ClassificationOutcome.Incorrect := by
  grind [classificationOutcome_spec]
