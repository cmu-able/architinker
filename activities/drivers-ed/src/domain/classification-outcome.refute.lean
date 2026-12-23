-- This intentionally false claim is checked separately and must fail.
-- Only the imported contract is visible here, not the implementation.
import «classification-outcome.test.types»

theorem refuteEmptyChoices : classificationOutcome { accepted := #[], defensible := #[] } Category.QA =
    ClassificationOutcome.Defensible := by
  grind [classificationOutcome_spec]
