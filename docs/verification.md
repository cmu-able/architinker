# Verification assessment

Classification outcomes now have a checked Lean proof. The rest of the application remains outside formal verification.

See the [specification](../plans/activities/drivers-ed/domain/classification_outcome.md), [evidence and limits](../research/activities/drivers-ed/domain/classification_outcome.md), and [setup instructions](formal-verification-setup.md).
The [suite plan](plans/ARCHITINKER-PLAN.md), [activity plan](plans/DRIVERS-ED-PLAN.md), and [milestone status](milestones.md) remain authoritative. No deferred milestone is implemented by this work.

## What is checked

```text
LearnerApp -> Driver’s Ed feedback -> typed activity-facing alias
                                  -> proven classificationOutcome
                                  -> Correct / Defensible / Incorrect
```

The alias is the exact proven function, not a wrapper. The function checks accepted membership before defensible membership. Its three biconditionals characterize every returned outcome for every typed input.
The production stage still requires a nonempty accepted list, and content validation still rejects overlapping labels. The lower-level decision rule also describes the existing behavior of empty and overlapping arrays.

`pnpm proof:check` checks the actual implementation and six formal examples, rejects two false examples, and runs the trust audit. `pnpm proof:spec` checks the contract examples and separately requires two intentionally false Lean claims to fail.
The classifier proof depends only on Lean's standard logical axioms. The generated example contract axiom is justified by the classifier's separately checked proof in the same trust run.

The proof assumes plain typed input data without proxies, getters, or setters, unchanged JavaScript built-ins, faithful LemmaScript translation, and the pinned Lean kernel/library semantics. It uses no arithmetic assumptions.
It does not prove content approval, feedback text, architectural significance, or learning effectiveness.

## Results actually obtained

Checks used the new Node `26.15.1` and existing pnpm `10.34.10` pins.

| Check                                              | Result                                                                                                          |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `pnpm proof:setup`                                 | Passed; persistent PDD Kit tools installed                                                                      |
| `pnpm proof:check`                                 | Passed; classifier and six examples proven, two false examples rejected, trust justified                        |
| `pnpm proof:report`                                | Passed diagnostic run; assumptions and axioms reviewed                                                          |
| `pnpm proof:spec`                                  | Positive examples passed and false claims rejected                                                              |
| Full specification mutation run                    | 8 of 8 mutants rejected; planning specification-quality gate passed                                             |
| Full automated implementation mutation run         | Zero available sites; implementation specification-quality gate refused to pass                                 |
| Manual implementation mutations                    | Wrong accepted/default labels and removal of the accepted branch regenerated and rejected by the original proof |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Passed                                                                                                          |
| `pnpm check:architecture`                          | Passed                                                                                                          |
| `pnpm content:validate`                            | Passed; 18 questions validated                                                                                  |
| `pnpm test`                                        | Passed; 15 tests, including all 1024 canonical membership assignments                                           |
| `pnpm build`, preview-mode build                   | Passed                                                                                                          |
| `pnpm exec playwright test` outside sandbox        | Passed; all 60 desktop/mobile Chromium tests                                                                    |

The initial `pnpm check` run stopped at sandbox localhost restrictions after its other checks passed. Earlier permission-review attempts timed out; a later authorized browser run succeeded. These earlier restrictions no longer prevent a browser-test verdict for this change.
The automated code-mutation gate did not pass. Its lack of sites is recorded with the manually rejected mutants rather than counted as a zero-case success.
Proof checks are currently local commands separate from application CI. They do not yet gate merges automatically.
The Docker base index digest was verified directly against the registry with `docker buildx imagetools inspect node:26.15.1-bookworm`, correcting the initial web-derived digest. The development container was not rebuilt. A frozen offline dependency-install attempt aborted at a noninteractive modules-replacement prompt; dependency pins and lockfile remain unchanged.

## Remaining proof targets

| Owner                                            | Candidate guarantees                                                            | Current limit                                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `openingQualitySubtypes`, `matchesPracticeFocus` | Focus uses opening-stage accepted labels and matching concept/subtype tags      | Full module still contains unsupported nonempty tuple types; not proved                          |
| Session transitions in `development-view.tsx`    | One answer per stage, explicit context reveal, correct completion and extension | Current component has nested event handlers unsupported by extraction; not proved                |
| `shufflePracticeQuestions`                       | Permutation and unchanged input                                                 | Stateful random draws, floating-point semantics, loop and swap translation require investigation |
| Content schema/compiler                          | Valid references, approved-only selection, stable ordering                      | YAML, Zod, filesystem operations, and exception handling need explicit runtime boundaries        |
| Learner shell and browser                        | Navigation, focus, scrolling, pointer capture, responsive layout, accessibility | Browser/device testing; not covered by this TypeScript proof                                     |

Start subsequent proof work with the pure focus rules. Pure session transitions may be another useful activity-owned boundary after separate design review. A TLA+ model with implementation trace replay is an option for lifecycle protocols that cannot be translated faithfully; checking a model alone does not prove the React implementation.

## Representation and tool choices

The original combined domain module could not be translated because of its variadic nonempty tuples and other constructs. Isolating the unchanged classification body avoids those constructs while preserving the production types and public call.
The pinned translator also emitted imported example enums in the wrong order. Singleton Category parameters and typed local literals produce correctly ordered Lean enums; those exact inputs are supplied by the runtime test harness.
Formal examples contain no Node APIs. Their runtime harness remains in the activity's existing test directory, preserving the domain boundary.
