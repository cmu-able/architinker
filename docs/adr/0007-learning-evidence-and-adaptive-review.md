# ADR 0007 — Driver’s Ed learning evidence and adaptive review

**Status** Accepted M4 direction; implementation pending owner milestone review.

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

The approved pilot defaults live in versioned domain configuration, not UI code:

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
