> Owner approved M4 on 2026-12-29. This is the review record; M5 remains deferred.

M4 needs a consistent definition of learning evidence before adaptive practice can make decisions. This first slice records the policy and adds a deterministic evidence projection over saved answers.

## Changes

- Add ADR 0008 with the agreed first-response/contextual-stage policy, pilot mastery thresholds, intermittent-use review rules, and architectural ownership.
- Add `deriveEvidence` and its structural attempt contract inside the activity domain.
- Treat correct and defensible answers as successful classification; give each question/evidence-version one distinct initial example per associated concept.
- Keep contextual responses separate, deduplicate replayed session responses, retain compatible editorial evidence, and exclude incompatible or unavailable metadata without deleting history.
- Extend question types for domain and answer-specific misconception metadata, and record M4 authorization in milestone status.

## Review guide

1. Read `docs/adr/0008-learning-evidence-and-adaptive-review.md` for the pedagogical and compatibility rules.
2. Review `activities/drivers-ed/src/domain/learning-engine.ts`, particularly eligibility, chronological ordering, and first-example deduplication.
3. Read `activities/drivers-ed/tests/learning-engine.test.ts` as executable examples of those rules. Check that contextual stages and retries cannot become additional transfer examples.

The domain remains independent of React, storage, and HTTP, following ADRs 0002 and 0003. Mastery calculations are added in slice 2.

## Validation at initial submission

- Three synthetic evidence tests pass.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm check:architecture`, `pnpm content:validate`, and `pnpm test` passed for this layer.
- All 228 existing desktop/mobile Chromium browser checks passed. The initial sandboxed `pnpm check` could not bind localhost for browser servers; the browser suite passed when rerun with local-server permissions.

## Stack position

**1 of 5**, based on `main`. Review in order: evidence → mastery/review → adaptive sessions → learner explanations. M4 requires owner milestone review before M5.

Review chain: [1 — Evidence](https://github.com/cmu-able/architinker/pull/31) → [2 — Mastery/review](https://github.com/cmu-able/architinker/pull/32) → [3 — Adaptive sessions](https://github.com/cmu-able/architinker/pull/33) → [4 — Learner explanations](https://github.com/cmu-able/architinker/pull/34) → [5 — Category progress](https://github.com/cmu-able/architinker/pull/35).

Integration with main preserves the quality reference as ADR 0007 and uses ADR 0008 for M4 learning evidence. Both the reference navigation and learning progress views remain available.
