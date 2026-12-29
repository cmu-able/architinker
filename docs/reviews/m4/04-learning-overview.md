> Owner approved M4 on 2026-12-29. This is the review record; M5 remains deferred.

Learners can now inspect concept evidence and a recommended next practice action on home, during setup, and in session summaries. Adaptive questions explain their selection through an accessible disclosure outside the swipe interaction.

## Changes

- Add the activity-owned progress overview and export its home component through the public package root; the shell retains navigation ownership.
- Show mastery counts, evidence by concept, threshold explanations, and recommendations for due reviews or developing concepts.
- Keep detailed setup evidence collapsed so primary controls fit small phones; place “Why this question?” outside the swipe card so pointer capture cannot intercept it.
- Rename the learner-facing entry to “Adaptive practice” while retaining the persisted `adaptive-preview` identifier.
- Let contextual-stage mistakes target misconception practice while keeping their transfer and review credit separate; preserve stage identity in derived evidence.
- Move versioned pilot configuration to `content/drivers-ed/learning.ts` and require explicit injection into the pure engine.
- Record M4 verification, stack order, limitations, and the owner review gate in `docs/m4-review.md`, ADR 0008, and milestone status.

## Review guide

1. Read `docs/m4-review.md` for the complete acceptance mapping, policy, compatibility decisions, and limitations.
2. Review `progress-overview.tsx` and its single shell integration: learning behavior belongs to the activity, with navigation owned by the shell.
3. Inspect the setup/summary disclosures and recommendation placement in `development-view.tsx`; then review the small-phone and home-to-session browser tests.
4. Review the content-owned configuration and stage-aware diagnostic changes in the domain alongside their synthetic tests.

## Validation at initial submission

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm check:architecture`, and `pnpm content:validate` passed.
- `pnpm test`: 29 passed, including 11 synthetic engine tests.
- `pnpm test:e2e`: all 234 desktop/mobile Chromium checks passed, including offline use, recovery, gestures, pinned choices, timestamp preservation, and learner explanations.
- After the configuration move, both normal/preview builds and eight affected desktop/mobile browser checks passed.
- Physical iOS/Safari checks remain a device follow-up. Pilot thresholds are configurable policy rather than validated claims of learning effectiveness.

## Stack position and review gate

**4 of 5**, based on `feature/m4-adaptive-sessions`. Review after the preceding three slices. M4 awaits owner milestone review; M5, deployment, and live-data collection remain deferred.

Review chain: [1 — Evidence](https://github.com/cmu-able/architinker/pull/31) → [2 — Mastery/review](https://github.com/cmu-able/architinker/pull/32) → [3 — Adaptive sessions](https://github.com/cmu-able/architinker/pull/33) → [4 — Learner explanations](https://github.com/cmu-able/architinker/pull/34) → [5 — Category progress](https://github.com/cmu-able/architinker/pull/35).

## Review follow-up

The home overview now merges committed and pending learning evidence after its durable read, labels unsaved evidence explicitly, and removes the warning after recovery. A public-navigation regression covers failure, home/session consistency, and recovery. Current combined verification is recorded in `docs/m4-review.md`.
