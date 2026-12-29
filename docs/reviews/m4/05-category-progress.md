> Owner approved M4 on 2026-12-29. This is the review record; M5 remains deferred.

Session completion and early stop now show learner-facing progress for Business constraints, Technical constraints, Functional requirements, and Quality attributes. Each category compares this session with overall first-response performance, including success rate, distinct examples, and correct/justifiable/incorrect counts.

## Changes

- Add a pure `summarizeCategoryProgress` projection inside the activity domain, reusing the existing compatible-evidence rules.
- Add an internal completion-view component with responsive category cards, side-by-side session/overall results, an explicit “Not practiced” state, and an explanation of the reporting rules.
- Group by accepted opening-stage labels, matching focused practice. Categories can overlap; a justifiable response remains successful in the question’s category.
- Keep overall statistics based on first responses to distinct compatible questions/evidence versions. Retries and contextual stages cannot inflate those counts or rates.
- Include opening responses when the learner stops before later context. Clarify the existing session counter as completed questions, and preserve warnings for answers held only in memory.
- Record the owner-authorized M4 addition in the activity plan, ADR 0008, milestone status, and M4 review guide.

## Review guide

1. Read the category-progress section of ADR 0008 for grouping, denominator, overlap, and early-stop semantics. These statistics are descriptive; concept mastery continues to use its existing transfer and spaced-review evidence.
2. Review `activities/drivers-ed/src/domain/category-progress.ts` and its synthetic tests. In particular, compare a later session’s correct response with an earlier incorrect first response: the session changes while the overall first-response record remains accurate.
3. Inspect `category-progress.tsx`, the completion-screen integration, and the narrowly scoped responsive CSS. The activity owns the screen; navigation, persistence schemas, and public shell exports retain their existing contracts.
4. Review `tests/e2e/drivers-ed-category-progress.spec.ts`: completed sessions, reload, a subsequent session, partial contextual questions, unavailable storage, all four practice modes, and horizontal overflow are covered on desktop/mobile.

## Validation

- The missing summary was reproduced through the public learner interface before implementation; the pure projection also began with a failing public-interface test.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm check:architecture`, and `pnpm content:validate` pass.
- `pnpm test`: 37 pass, including five new category-projection tests.
- `pnpm test:e2e`: 256 pass across desktop/mobile Chromium. After the compact comparison refinement, normal/preview builds and all 14 category-progress browser checks pass again.
- The final 320px phone layout was visually inspected with no horizontal overflow. Physical iOS/Safari checks remain a device follow-up.

## Stack position and review gate

**5 of 5**, based on `feature/m4-learning-overview` / [PR #34](https://github.com/cmu-able/architinker/pull/34). Review after the [original four M4 slices](https://github.com/cmu-able/architinker/pull/31).

M4 remains awaiting owner review. M5, deployment, and live student data collection remain deferred.

## Dependency review follow-up

This slice is rebased onto the PR 32–34 fixes for simultaneous evidence ordering,
history/write status, cross-session repeats, and pending home evidence. The full
combined pipeline is rerun after propagation; the earlier 14 layout checks remain
part of the category-progress verification.
