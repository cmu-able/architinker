# ADR 0008 — Driver’s Ed learning evidence and adaptive review

**Status** Accepted and implemented; owner approved M4 on 2026-12-29. No later milestone is authorized.

## Context and ownership

The owner authorized M4 on 2026-12-27, including separate stacked slices.
Practice is expected to be intermittent, with returns around March and April
exams. Long absences are normal. M4 remains inside Driver’s Ed: pure domain
functions consume validated attempts and bank metadata; the activity adapter
owns IndexedDB and React. No shared learning package or network dependency is
needed (ADRs 0002 and 0003).

## Evidence policy

- Correct and defensible answers are equally successful classification evidence.
- The earliest initial-stage response to a question/evidence-version is its one
  distinct transfer example for each associated concept. Multi-concept items
  contribute once to each concept. Concepts are evaluated independently.
- Later contextual stages are retained and evaluated separately. They do not
  become additional transfer examples or advance initial-stage review schedules.
- Repeated initial-stage responses remain useful for corrective practice and
  due reviews. Replaying the same session/question/stage cannot add evidence.
- Compatible editorial revisions retain eligibility. An evidence-version change,
  missing/retired question, unknown stage, or future timestamp excludes that
  response from current calculations without deleting history. Re-derivation
  uses current compatible metadata; bank revision history remains M5 work.
- Ordering uses timestamps, then attempt IDs for deterministic simultaneous
  events. No wall clock, random source, browser storage, or HTTP is read by the
  domain. The caller supplies time and a selection seed.

## Mastery and review

The approved pilot defaults live beside activity content and are injected into
the domain as versioned configuration:

- Unexplored: fewer than two distinct examples. Otherwise developing until
  proficiency criteria hold.
- Proficient: at least four distinct initial examples, with at least 80% success
  over the latest five distinct examples (use all available when there are four).
- Established: additionally two successful due reviews on different questions,
  two known domains among successful evidence, and at least seven days from
  initial evidence to the latest qualifying successful due review.
- Recent qualifying failures can lower mastery. Use the latest eligible result
  per distinct question, including due reviews, in the rolling accuracy window.
  Immediate retries cannot erase failure or promote mastery.
- The first initial response starts a 1-day review interval. Successful due
  reviews advance one step through 1, 3, 7, 14, 30 days; failures reset to one day.
  A failed immediate retry can bring the next review closer but does not move an
  existing due date later. Successful early retries do not change the schedule.
- Intervals start at the actual qualifying response. Long absences create one due
  review per question, not accumulated debt, and never advance intervals alone.
  Absence by itself does not lower mastery. No notifications or exam dates.

The precise failure reset and recent-evidence treatment above are reversible
implementation choices. These thresholds are pilot policy, not validated
pedagogical findings. Changing configuration requires a new configuration
version; changing calculation semantics requires a new algorithm version.
Derive state from immutable history rather than overwriting historical results.

## Selection and compatibility

Adaptive practice mixes due reviews, misconception contrasts, unseen transfer
examples, and underexplored concepts. It must not drain an overdue queue before
allowing fresh examples. Only incorrect answer-specific tags diagnose a
misconception. Respect explicit focused/guided filters and avoid immediate
repeats when alternatives exist. Existing non-adaptive modes remain available
without gates. Pin selected items and reasons for resume; never replace an
active item after a bank update. Legacy snapshots without M4 metadata remain
resumable; unknown domain metadata cannot establish domain breadth.

## Validation

Synthetic fixtures exercise evidence, clock-controlled review and mastery,
seeded selection, regression, version changes, and public persistence and learner
interfaces. Each stack layer records its checks. M4 completion requires owner
review before any M5 implementation, deployment, or live data collection.

## M4 implementation notes

Review schedules and mastery are derived from the existing atomically persisted
attempts, rather than stored as a second mutable projection. Session metadata
pins selected questions, reasons, seed, and algorithm/configuration versions;
attempts receive version attribution. Optional additions keep legacy IndexedDB
version-2 records readable. A small adapter cache exposes committed and pending
answers for in-memory selection while preserving the distinction between saved
and failed writes; committed timestamps always remain canonical.

Even adaptive slots prefer due reviews, odd slots prefer misconception contrasts
or unseen examples; empty pools fall back to available practice. Within a pool,
favor less-explored concepts, then seeded ties (oldest due first for review).
Selection excludes questions already in the session and avoids the last question
when alternatives exist. Explicit focused/guided modes keep their existing pools.
The persisted mode identifier `adaptive-preview` remains readable for compatibility,
but the learner-facing name is now “Adaptive practice.”

Contextual-stage errors can guide misconception selection without promoting
transfer or review evidence. The latest response per question/stage supplies
diagnostic tags. Pilot configuration is `content/drivers-ed/learning.ts`;
the engine requires explicit configuration and cannot import content or adapters.

The activity exports its home progress component through the public package root.
It owns evidence loading and explanation; the shell continues to own navigation.
See [the M4 review](../m4-review.md) for stack order, checks, and limitations.

## Category progress at session completion

The owner extended M4 on 2026-12-28 to show learner-facing progress for the four
classification categories after every completed or stopped session. This adds
a descriptive projection and leaves concept mastery and review scheduling under
the existing evidence policy.

Group responses by the question’s accepted opening-stage labels, matching the
existing focused-practice contract. A question with several accepted labels
appears once in each applicable category; totals can overlap. A defensible
response is successful in the question’s group even when it uses another label.
These are results on questions in a category, not a claim that every response
explicitly selected that label.

“This session” uses the first eligible opening response per question in the
current session, including questions stopped before later context. “Overall
first responses” uses the first eligible opening response per distinct question
and evidence version across sessions. Replayed responses, later contextual
stages, and immediate retries cannot inflate the overall count or success rate.
Compatible editorial evidence remains eligible; incompatible or unavailable
metadata is excluded without deleting historical answers. An empty denominator
is displayed as “Not practiced,” never 0%.

The completion view displays correct, justifiable, and incorrect counts with
success rates and evidence counts. It labels the existing question counter as
completed questions, so an opening response can appear in category evidence
while its contextual question remains unfinished. In-memory answers can appear
with an explicit unsaved warning. No new storage fields, routes, analytics, or
shared package are needed: a pure activity-domain projection feeds an internal
activity component on the existing completion screen.
