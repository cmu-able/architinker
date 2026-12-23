import «classification-outcome.test.def»

prove_correct spotAccepted by
  velvet_vcgen [spotAccepted] with finish [Pure.spotAccepted]

prove_correct spotLaterAccepted by
  velvet_vcgen [spotLaterAccepted] with finish [Pure.spotLaterAccepted]

prove_correct spotLaterDefensible by
  velvet_vcgen [spotLaterDefensible] with finish [Pure.spotLaterDefensible]

prove_correct spotIncorrect by
  velvet_vcgen [spotIncorrect] with finish [Pure.spotIncorrect]

prove_correct spotAcceptedPrecedence by
  velvet_vcgen [spotAcceptedPrecedence] with finish [Pure.spotAcceptedPrecedence]

prove_correct spotEmptyChoices by
  velvet_vcgen [spotEmptyChoices] with finish [Pure.spotEmptyChoices]
