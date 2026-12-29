> Owner approved M4 on 2026-12-29. This is the review record; M5 remains deferred.

Adaptive sessions now use saved learning evidence to select the next question and preserve that choice across reloads. The existing preview entry point becomes operational; learner-facing explanations follow in slice 4.

## Changes

- Add seeded selection among due reviews, answer-specific misconception contrasts, unseen transfer examples, and less-explored concepts.
- Alternate review opportunities with fresh/targeted practice, respect eligible pools, exclude questions already selected in the session, and avoid immediate repeats when alternatives exist.
- Pin selection reasons, seed, and algorithm/configuration versions in the saved session; attribute new answers to their learning versions.
- Preserve domain and misconception metadata through the learner bundle and saved bank snapshot.
- Make committed and pending answers available for in-memory selection while retaining truthful saved/failed status.
- Preserve in-memory resume when a history read fails, and keep the original committed answer timestamp when feedback is re-saved.
- Keep new fields optional so legacy IndexedDB version-2 records remain readable.

## Review guide

1. Start with `recommendQuestion` and its seeded/filtering tests in the activity domain.
2. Follow `prepareAdaptive` and snapshot updates in `development-view.tsx`: an active item and its explanation must remain pinned after reload.
3. Review `progress-store.ts`, especially optional schemas, canonical timestamps, and the distinction between committed and pending evidence. Attempt/session writes remain atomic.
4. Inspect the Vite bank metadata mapping and the public-interface browser tests in `drivers-ed-learning.spec.ts` and `progress-store.spec.ts`.

Other practice modes retain their existing filters and interactions. The persisted mode identifier remains compatible.

## Validation at initial submission

- Lint, typecheck, architecture checks, and all 28 unit/content/architecture tests passed at this layer.
- Eighteen focused browser checks passed, plus the clock-controlled timestamp regression test.
- Existing storage-failure, atomic-write, migration, and resume behavior remains covered. The timestamp regression was reproduced before the fix.

## Stack position

**3 of 5**, based on `feature/m4-mastery`. Review after evidence and scheduling; slice 4 adds the home/session explanations and milestone review record.

Review chain: [1 — Evidence](https://github.com/cmu-able/architinker/pull/31) → [2 — Mastery/review](https://github.com/cmu-able/architinker/pull/32) → [3 — Adaptive sessions](https://github.com/cmu-able/architinker/pull/33) → [4 — Learner explanations](https://github.com/cmu-able/architinker/pull/34) → [5 — Category progress](https://github.com/cmu-able/architinker/pull/35).

## Review follow-up

History-read failures now have a separate retryable warning and cannot override successful-save reporting or update safety. Slot zero uses the latest committed or pending answer to avoid an immediate cross-session repeat; regression tests cover both sources. Current combined verification is recorded in `docs/m4-review.md`.

## Standalone CI correction

The approved-bank/non-repeat integration assertions now land in this slice,
where adaptive selection first changes question order, rather than waiting for
the learner-overview slice. The old fixed shuffled-order assertion was the sole
cause of the two failing desktop/mobile CI cases; the corrected test retains
approved-content and no-immediate-repeat coverage. Application behavior is
unchanged.

The failure was reproduced in isolation. `CI=1 pnpm check` on this branch passed
all static checks, 31 unit/content/architecture tests, and 238 desktop/mobile
Chromium checks. Dependent slices were rebased with unchanged application and
test contents.
