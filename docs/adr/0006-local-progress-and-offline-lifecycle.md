# ADR 0006 — Local progress and offline lifecycle

**Status** Proposed for M3 owner review; persistence slice implemented.

Driver’s Ed owns its saved sessions and attempts. Its IndexedDB adapter stays outside
`src/domain/`; the learner shell continues to use activity public exports and owns
application lifecycle. No shared persistence package has a second consumer.

Use native IndexedDB transactions. This small store needs no additional database
library. Reuse the installed Zod dependency to validate records read from browser
storage. Database and record formats are explicitly versioned.

Save the session snapshot and any committed stage attempt in one read/write
transaction. An attempt is identified by session, question, and stage; resuming
feedback preserves its original answer and timestamp. Keep attempts after choosing
another session. No analytics outbox, installation identifier, or transmission is
introduced before M6.

A session snapshot retains its shuffled bank, question IDs, revision/evidence
versions, stage IDs, bank version, mode, filters, guide, session limit, and position.
This pins feedback and unrevealed contextual stages to the session's original
content. Choosing another session uses the current build's content. Browser-local
records are untrusted and must be validated before resume.

Feedback and advancement remain immediate while local transactions run. The
status distinguishes pending, saved, and failed writes; a failed save is reported
without blocking practice. Storage failures must never be reported as successful saves. Reload
restores a dragged but uncommitted card as an unanswered question.

Offline caching and update lifecycle are implemented in the upper M3 stack layer.

The storage-recovery layer migrates database v1 to v2 by adding explicit attempt
record format versions; it preserves all original evidence and timestamps. A
malformed legacy record aborts the upgrade. Invalid snapshots are rejected before
writes, including out-of-range positions and inconsistent bank content. A failed
initial read disables writes until an explicit reset, preserving existing records.

Failed answer writes remain in memory for retry alongside subsequent session
writes. They are not durable until IndexedDB reports transaction completion.
Reset waits for queued writes, then deletes this activity's database following an
explicit learner confirmation. It also clears pending in-memory answers. No
export/import, analytics queue, or cross-device synchronization is introduced.

The shell queries a public boolean resume-status function; it does not read the
database or interpret activity records.

Review corrections: reset is exclusive while its IndexedDB deletion is pending;
saves from the old view are rejected, and its session controls are inert. A
blocked delete remains pending with close-other-tabs instructions, because
IndexedDB does not provide cancellation. Only actual success or error completes
reset. Initial read failure disables durable writes until reset but still records
new session snapshots and answers in memory for navigation and recovery.
