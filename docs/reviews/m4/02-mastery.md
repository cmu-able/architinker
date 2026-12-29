> Owner approved M4 on 2026-12-29. This is the review record; M5 remains deferred.

This slice turns eligible answer history into concept mastery and spaced-review schedules. It supports intermittent practice: returning after a long gap produces one review opportunity per question, and absence alone does not lower mastery.

## Changes

- Add `evaluateLearning`, an injected clock, and versioned pilot configuration to the pure activity engine.
- Derive unexplored, developing, proficient, and established concept states with reasons and supporting evidence counts.
- Require four distinct examples and 80% success for proficiency; require successful due reviews on two different questions, two known domains, and seven elapsed days for establishment.
- Advance successful due reviews through 1/3/7/14/30-day intervals, measured from the actual response; cap at 30 days and reset failures to one day.
- Allow qualifying failures to regress mastery. Immediate retries cannot add distinct examples, advance review intervals, or erase qualifying failures.
- Recompute from immutable history under configuration or evidence-version changes.

## Review guide

1. Review `LearningConfiguration` and the pilot values in `activities/drivers-ed/src/domain/learning-engine.ts`.
2. Follow schedule replay in `evaluateLearning`, then the concept-level first-response/recent-accuracy and establishment checks.
3. Read the clock-controlled tests for late returns, immediate retries, promotion/regression, domain breadth, elapsed time, and configuration compatibility.

This engine is integrated into sessions in slice 3. Slice 4 moves the pilot policy beside activity content and makes configuration injection explicit.

## Validation at initial submission

`pnpm lint`, `pnpm typecheck`, `pnpm check:architecture`, and `pnpm test` passed: 25 unit/content/architecture tests at this layer. Domain compilation confirms no browser, database, or network dependencies.

## Stack position

**2 of 5**, based on `feature/m4-evidence`. Review after the evidence policy; adaptive session integration follows. Thresholds and intervals are pilot policy, documented in ADR 0008.

Review chain: [1 — Evidence](https://github.com/cmu-able/architinker/pull/31) → [2 — Mastery/review](https://github.com/cmu-able/architinker/pull/32) → [3 — Adaptive sessions](https://github.com/cmu-able/architinker/pull/33) → [4 — Learner explanations](https://github.com/cmu-able/architinker/pull/34) → [5 — Category progress](https://github.com/cmu-able/architinker/pull/35).

## Review follow-up

Recent accuracy now reverses the full timestamp/attempt-ID replay order, and successful reviews after a failure use that same total order. New clock-controlled regressions reproduce both simultaneous-evidence issues from review. Current combined verification is recorded in `docs/m4-review.md`.
