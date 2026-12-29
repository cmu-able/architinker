# M4 — Adaptive learning review

**Status:** Owner approved M4 on 2026-12-29. M4 is complete; M5 requires separate authorization.

## Review order

Each slice has its own stack, rooted on the preceding slice. The fifth slice
implements the owner’s 2026-12-28 category-progress addition:

1. `feature/m4-evidence` → `main`: ADR 0008, compatible initial/contextual
   evidence, deduplication, and version eligibility.
2. `feature/m4-mastery` → `feature/m4-evidence`: versioned pilot configuration,
   concept mastery, due reviews, promotion and regression.
3. `feature/m4-adaptive-sessions` → `feature/m4-mastery`: seeded selection,
   pinned choices/reasons, bank metadata, and durable/in-memory history.
4. `feature/m4-learning-overview` → `feature/m4-adaptive-sessions`: home and
   session explanations, stage-aware diagnostics, content-owned configuration,
   recommendation disclosure, and milestone review.
5. `feature/m4-category-progress` → `feature/m4-learning-overview`: per-category
   session and overall first-response statistics on session completion and stop.

Prepared PR descriptions provide a file-by-file reading order and layer-specific
validation:

- [Evidence](reviews/m4/01-evidence.md)
- [Mastery and review](reviews/m4/02-mastery.md)
- [Adaptive sessions](reviews/m4/03-adaptive-sessions.md)
- [Learner explanations](reviews/m4/04-learning-overview.md)
- [Category progress](reviews/m4/05-category-progress.md)

The five stacks are published as draft PRs in review order:
[#31](https://github.com/cmu-able/architinker/pull/31),
[#32](https://github.com/cmu-able/architinker/pull/32),
[#33](https://github.com/cmu-able/architinker/pull/33),
[#34](https://github.com/cmu-able/architinker/pull/34), and
[#35](https://github.com/cmu-able/architinker/pull/35).
Owner milestone review remains required before M5.

Merge in review order with merge commits. Once a predecessor’s exact tree is on main, retarget the next PR to main while preserving its already-checked head and dependency ancestry. Rebase and revalidate if main contains additional changes. The owner approved M4; no later milestone is authorized.

## Behavior and accepted pilot policy

[ADR 0008](adr/0008-learning-evidence-and-adaptive-review.md) records the evidence
policy, ownership, pilot thresholds, and reversible choices.

- Initial-stage first responses supply one distinct example per associated
  concept and question/evidence-version. Contextual stages remain separate;
  correct and defensible answers both count as successful classification.
- Proficiency requires four distinct examples and 80% success over the latest
  five distinct examples (all available when four), plus current qualifying
  accuracy. Establishment adds two successful due reviews on different
  questions, two known successful domains, and seven elapsed days of evidence.
- First responses start a one-day review interval. Successful due responses
  advance through 1, 3, 7, 14, 30 days, one step at a time, measured from the
  actual response. Failures reset to one day; early failures cannot postpone
  the existing due date. Successful early retries do not change it.
- Long gaps create one review opportunity per question, never accumulated debt.
  Absence alone does not lower mastery. Qualifying failures can lower mastery;
  successful due reviews after the latest qualifying failure must rebuild
  establishment evidence. Immediate retries cannot erase that failure.
- Adaptive sessions alternate due-review opportunities with misconception
  contrasts or unseen examples, favor concepts with less evidence, respect
  eligible pools, and avoid immediate repeats when alternatives exist. Other
  modes remain available. No exam calendar or notifications were added.
- Current concept evidence appears on home, in a collapsed setup disclosure,
  and in session summaries. Adaptive questions have an accessible “Why this
  question?” disclosure outside the swipe interaction surface.

## Architecture and compatibility

The domain accepts a clock, seed, attempts, and compatible bank metadata. It
imports only activity domain code. The activity injects the typed pilot policy
from `content/drivers-ed/learning.ts`. The activity owns learning explanations and
exports a home-summary component through its package root; the shell owns
navigation. No shared package, backend, new collection, or deployment is needed.
The diff follows ADRs 0002, 0003, and 0006.

Mastery and schedules are reproducible projections of immutable attempts. The
existing atomic session/attempt transaction remains the durable source; there
is no separately persisted projection to get out of sync. New session learning
metadata pins the seed, algorithm/configuration versions, and selection reasons;
new answers retain algorithm/configuration attribution. Fields are optional for
legacy records, so the IndexedDB schema stays at version 2. Missing legacy domain
metadata cannot establish breadth. Compatible bank metadata is now preserved
through the learner bundle and saved snapshot.

Failed answers can guide the current tab while the existing storage warning
continues to report that they are unsaved. Re-saving committed feedback retains
its original timestamp, including in the in-memory evidence view. Reloads retain
selected items and explanations rather than rerunning selection for active items.
Historical responses remain stored when a substantive evidence-version change
makes them ineligible for the current projection.

## Verification

All commands used the pinned Node 26.15.1 and pnpm 10.34.10.

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and
  `pnpm check:architecture`: passed. Manual diff review against ADRs 0002, 0003,
  and 0006 found no ownership or import deviations.
- `pnpm content:validate`: passed for all 142 authored questions.
- `pnpm test`: 29 passed, including 11 synthetic learning-engine tests plus
  architecture, content, and existing domain checks.
- `pnpm test:e2e`: 234 passed in desktop and mobile Chromium projects. This
  includes offline, stale-cache/update, storage failure, migration, reset,
  gesture, focus, version attribution, pinned-selection, and summary coverage.
- After moving policy to content-owned configuration, `pnpm build` and
  `pnpm build --mode drivers-ed-preview` passed, followed by eight affected
  adaptive/mastery browser checks across desktop and mobile.
- `git diff --check`: passed.

The initial sandboxed `pnpm check` completed its non-browser checks but browser
servers could not bind localhost (`EPERM`). Browser checks were rerun with local
server/browser permissions. No check failure remains. The timestamp regression
was reproduced through the public store before its fix; new evidence/engine and
learner-overview tests also failed before their implementations.

Automated mobile coverage uses Chromium emulation. Physical iOS/Safari touch,
installation, and browser-eviction checks were not performed in this session.

## Category-progress follow-up

Session completion and early stop now show the four classification categories,
each with this-session and overall first-response results. Correct, justifiable,
and incorrect counts appear with success rates and distinct-example counts.
Unpracticed categories show no percentage. The explanatory disclosure records
accepted-label grouping, overlapping categories, partial contextual questions,
and the overall first-response denominator. Concept mastery and next steps
remain on the same completion screen. Unsaved answers retain an explicit warning.

The pure `summarizeCategoryProgress` projection reuses compatible evidence and
has no React/storage/HTTP dependency. The internal `CategoryProgress` component
adds no shell exports or routes. Existing records and mastery calculations keep
their current formats and semantics. See ADR 0008 for exact reporting rules.

Follow-up verification used pinned Node 26.15.1 and pnpm 10.34.10:

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm check:architecture`, and `pnpm content:validate`: passed.
- `pnpm test`: 34 passed, including five category-progress projection tests.
- `pnpm test:e2e`: 248 passed across desktop/mobile Chromium. Normal and preview
  builds plus all 14 category-progress checks passed again after the compact
  side-by-side layout refinement.
- `git diff --check`: passed. The missing completion statistics were reproduced
  through the public learner interface before implementation.
- A 320px phone viewport was visually checked without horizontal overflow.
  Physical iOS/Safari checks remain outstanding.

The final diff follows ADRs 0002 and 0003: no shell navigation change, new public
export, shared abstraction, browser-dependent domain logic, storage migration,
or analytics collection was introduced.

## Review fixes (2026-12-28)

- PR 32: recent accuracy and post-failure review counts use the full timestamp
  and attempt-ID replay order, including simultaneous answers. Regressions
  reproduce the reported 60% accuracy and two-review establishment cases.
- PR 33: history availability has a separate retryable state from write status;
  current-save reporting and update safety remain truthful after a history-only
  read failure. A new adaptive session excludes the most recently answered
  question from committed or pending history when alternatives exist.
- PR 34: home merges pending evidence after loading durable answers and warns
  explicitly when evidence is unsaved; the warning clears after recovery.
- PR 35 is rebased onto all fixes. Reporting denominators, mastery policy, and
  review intervals retain their agreed meanings.

Each issue was reproduced through a public domain or learner interface before
its fix. The original-layer checks passed (PR 32: 27 unit/content/architecture
and 228 browser tests; PR 33: static checks plus 34 focused browser checks;
PR 34: 32 unit/content/architecture and 242 browser tests).
The final combined `pnpm check` passed formatting, lint, typecheck, architecture,
content validation, all 37 unit/content/architecture tests, and all 256
desktop/mobile Chromium browser tests. `git diff --check` also passed.

## Standalone slice CI correction (2026-12-29)

PR 33’s CI exposed an integration test that still expected a fixed shuffled
question order after adaptive selection was introduced. The appropriate
approved-bank and non-repeat assertions had landed in PR 34, one slice too late.
Those assertions now land in PR 33. Application behavior is unchanged.

The failure was reproduced locally before correction. `CI=1 pnpm check` on
PR 33 in isolation passed formatting, lint, typecheck, architecture, content
validation, 31 unit/content/architecture tests, and all 238 desktop/mobile
Chromium checks. PRs 34 and 35 were rebased; their tracked file contents were
identical to their previously green versions before this documentation update.
Stack verification must cover each changed slice’s full standalone pipeline as
well as the combined tip.

## Main integration and owner acceptance (2026-12-29)

The owner approved merging M4. Integration with current main preserves the
quality-attribute reference, compact mobile navigation, and focused-practice
handoff alongside adaptive sessions and progress summaries. The quality reference
keeps ADR 0007; learning evidence is ADR 0008.

`CI=1 pnpm check` on the integrated tip passed formatting, lint, typecheck,
architecture, content validation, 39 unit/content tests, and all 272
desktop/mobile Chromium browser tests. Slice-specific CI is also required before
merging. M4 is complete; M5 remains deferred pending separate authorization.

## Limits and owner review

The thresholds and review intervals are configurable pilot policy, not validated
claims about learning effectiveness. Pure replay of device-local history is
appropriate for this corpus size; larger histories may eventually justify a
versioned cache. Browser eviction still removes local learning evidence. The
existing session snapshot pins an active bank; a new session uses the current
bank. Complete bank release/version policy and revision tooling remain M5 work.

The owner approved the pilot behavior and learner explanations on 2026-12-29. M5–M8 and live student data collection remain unauthorized. Merging uses the repository’s existing CI/Pages workflow without changing deployment settings.

Integration with main preserves the quality reference as ADR 0007 and uses ADR 0008 for M4 learning evidence. Both the reference navigation and learning progress views remain available.
