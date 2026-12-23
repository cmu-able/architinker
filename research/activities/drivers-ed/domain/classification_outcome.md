# classificationOutcome evidence

[Research](__research__.md) · [Plan](../../../../plans/activities/drivers-ed/domain/classification_outcome.md)

## Observations

The original function checks accepted membership first, defensible membership second, then returns Incorrect.
The activity feedback path imports it from classification.ts. The new domain module keeps this body and that import path.
ClassificationStage and ClassificationQuestion retain their nonempty tuple types; the content validator still checks disjoint label sets.

The initial trust command failed with NO PROOF and UNPROVEN for classificationOutcome (exit 1), establishing that generation alone does not pass the gate.
The runtime outcome/example and frozen-input tests, together with the existing classification/shuffle tests, passed: 5 tests, exit 0.

## Proof strategy

State three biconditionals on the actual function. Prove its generated method with Velvet against all finite category arrays and all four answers.
Use the function's contract alone to check concrete accepted, later accepted, later defensible, absent, overlapping, and empty-array examples.
Reject a false twin claiming an accepted answer is Incorrect. Inspect generated Lean and trust accounting; permit no unchecked proof holes or extra axioms.
Run specification and code mutation checks, an implementation-to-spec differential test, and independent reviews.
Retain a runtime same-reference check from the activity's old import path to the proven function.
No proof covers React rendering, gesture handling, content approval, or the remainder of the activity.

## Checks and inventory

Formal examples: spotAccepted, spotLaterAccepted, spotLaterDefensible, spotIncorrect, spotAcceptedPrecedence, spotEmptyChoices; false twins: refuteAccepted and refuteEmptyChoices.
Runtime tests: “the activity uses the specified classification function and its examples”; “classification leaves frozen answer lists unchanged”; “all 1024 category membership assignments match the outcome table”.
The runtime harness stays under activities/drivers-ed/tests to preserve the platform-neutral domain boundary; its pure formal examples stay beside the source.

## Tool findings

The isolated implementation with exact Category and ClassificationOutcome unions translates into enum-based Lean types and matching branches without warnings.
The first imported-example translation emitted the answer enum after a structure that referenced it, and passed string literals where enum constructors were required.
No claim is made from that invalid translation. Singleton Category parameters and typed local literals avoid that ordering bug. The regenerated example modules and their six proof methods now build successfully.

## Review

Specification review round 1: Sol and Terra both approved the unchanged contract and independently passed the plan checker and the formal-example build. Proof review round 1 also passed in both separate review sessions. The available review lines are Sol and Terra; the author uses Astra.

## Result

The specification is ready to prove. The original user request authorizes proof of this existing classification rule. The implementation proof has now passed; see the final evidence below.

## Specification mutation checks

The first full run killed 7 of 8 mutants. Replacing the Defensible condition's AND with OR survived because the resulting inconsistent imported contract could prove positive examples vacuously.
An independent reviewer confirmed that empty choices incorrectly becoming Defensible is provable under that mutant but not the original contract.
A second negative check also rejects an accepted answer becoming Incorrect; this catches the analogous inconsistent OR mutation of the Incorrect clause.
The planning check runs the positive examples, then separately compiles both false claims and requires each to fail with a grind proof failure. Infrastructure errors do not count as rejection.
The source contract itself did not change during these repairs to its checks.

The final planning mutation run killed all 8 of 8 available mutants, with zero survivors. `pdd-kit tool lemmascript spec-quality --unit classificationOutcome --phase plan --relation in-place --report /private/tmp/architinker-outcome-spec-mutations.json --spec activities/drivers-ed/src/domain/classification-outcome.ts --spot activities/drivers-ed/src/domain/classification-outcome.test.ts` exited 0 and reported SPEC QUALITY PASS.

## Final proof evidence

The actual function body is proven by `classification-outcome.proof.lean`; the source's three equivalences remain byte-for-byte those pinned in commit e856b69.
`pnpm proof:check` exited 0: classifier and all six examples proven, both false twins rejected, `trust account: justified`.
`pnpm proof:report` exited 0. The classifier audit reports only Lean's standard propext, Classical.choice, and Quot.sound axioms. The example methods use the generated classifier-contract axiom, which the same trust run justifies by checking the classifier's own proof.

Separate reviewer sessions were requested using gpt-6.2-sol and gpt-6.1-terra. Both independently ran proof:check and proof:report successfully, inspected the activity's same-reference alias, and approved round 1. The agent runtime did not expose actual model-version metadata to the reviewers; these are the requested model selections, with no fallback reported by the spawning API.
The Sol review regenerated TypeScript scratch mutants: accepted Correct to Incorrect, removal of the accepted branch, and default Incorrect to Correct. All generated successfully and failed the original Lean proof with exit 1.
The Terra review independently changed generated Lean return bodies for accepted and defensible outcomes, which also failed with exit 1. These are Lean-body mutations, not independent translator reruns.
The Sol runtime oracle also checked 960 repeated-label and overlap cases. The kept runtime test checks all 1024 canonical category-membership assignments; these finite checks do not replace the universal proof.

## Mutation-tool limitation

The full backend code-mutation command completed but found zero sites. The code consists of membership predicates and string-valued return branches, which this mutator did not alter.
`pdd-kit tool lemmascript spec-quality --unit classificationOutcome --phase prove --relation in-place --report /private/tmp/architinker-outcome-code-mutations.json --source activities/drivers-ed/src/domain/classification-outcome.ts --spec activities/drivers-ed/src/domain/classification-outcome.ts --proof activities/drivers-ed/src/domain/classification-outcome.proof.lean` exited 1 because zero sites cannot satisfy its code-mutation bar.
This automated gate did not pass. Manual source mutants above were rejected instead; this is an explicit tooling limitation, not an equivalence waiver or a zero-case success.
The final planning specification-quality gate passed all 8 available mutants with no survivors.

## Integration and remaining limits

`pnpm check` passed formatting, lint, strict type checking, architecture conformance, content validation, 15 Node tests, and both builds, then stopped at sandbox localhost permission restrictions.
A separately authorized `pnpm exec playwright test` outside the sandbox exited 0: all 60 desktop/mobile Chromium tests passed in 20.8 seconds.
The runtime alias identity test and browser feedback tests exercise the actual application path to the proven function.
The proof checks remain separate local commands; the existing application CI does not yet gate them. This is a proof-only change, not a deployment or new learning milestone.
Input immutability is regression-tested on frozen arrays; no separate frame postcondition is claimed. Browser behavior, content validation, focus filtering, shuffle, and session lifecycle remain outside the formal proof.

## Final canary and documentation checks

A scratch copy with an added `//@ ensures false` generated successfully, then failed the actual implementation proof at ensures_4 with `finish failed` (checker exit 1). No canary changes were applied to production source.
The paired documentation trees contain 4 plan indexes, 4 research indexes, and 1 entrypoint pair. Local link traversal found 0 broken links; missing or duplicate operations in this proof scope: 0. The PDD operation-plan check passed.
The unchanged approved suite/activity plans remain under docs/plans; the new plans/ tree records only this formal specification.
