import Lake
open Lake DSL

require LemmaScript from "../../.pdd-kit/vendor/LemmaScript"

package driversEd where
  packagesDir := "../../.pdd-kit/vendor/LemmaScript/.lake/packages"

-- Verify the classifier used by the activity and its contract examples.
@[default_target]
lean_lib DriversEdDomain where
  srcDir := "src/domain"
  roots := #[`«activity.def», `«classification-outcome.types», `«classification-outcome.def»,
    `«classification-outcome.proof»,
    `«classification-outcome.test.types», `«classification-outcome.test.def»,
    `«classification-outcome.test.proof»]
