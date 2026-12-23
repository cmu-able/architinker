# ADR 0006 — Local progress and offline lifecycle

**Status** Proposed for M3 owner review.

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

The learner builds its offline cache with Vite PWA 2.0.0 and Workbox, following
[prompt-mode updates](https://vite-pwa-org.netlify.app/guide/prompt-for-update.html).
The generated worker precaches the HTML, hashed scripts (including the bank),
styles, manifest, and icon. Worker installation must finish before offline
readiness is shown. No runtime bank fetch or partial bank replacement is used.
Cache installation failure leaves the prior active worker available.

Registration and activation belong to the learner shell. Driver’s Ed reports a
safe boundary through an optional public callback: saved session selection or a
saved summary. This conservative default waits for the learner to stop or finish
a session. The shell offers an explicit update action only at those boundaries
or on home. It drains local writes before activation/reload. Active questions,
contextual stages, and feedback never trigger an automatic reload, including
when another tab activates an update. A resumed session retains its pinned
content; choosing another session uses the newly loaded build. If its saved guided
index no longer exists, selection offers the first current distinction; with no
distinctions it offers mixed practice. These are reversible UI defaults and never
change an active item.

The service worker is disabled on the Vite development server. Production and
synthetic preview builds each generate a worker. Relative scope and manifest
URLs preserve static hosting below a path prefix. Hosting selection and live
deployment remain unapproved.

The storage-recovery layer migrates database v1 to v2 by adding explicit attempt
record format versions; it preserves all original evidence and timestamps. A
malformed legacy record aborts the upgrade. Invalid snapshots are rejected before
writes, including out-of-range positions and inconsistent bank content. A failed
initial read disables writes until an explicit reset, preserving existing records.

Failed answer writes and their latest session snapshot remain in memory across
same-page navigation for retry alongside subsequent writes. Durable store reads
continue to reflect only completed transactions. They are not durable until IndexedDB reports transaction completion.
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

Vite PWA's declarations reference an unused optional assets-generator peer, and
Workbox's declarations do not typecheck with the repository's strict optional
property rules and browser-only globals. Only the Vite tooling project uses
`skipLibCheck`; its source still uses all strict compiler options. Learner source,
activity, domain, and test projects keep declaration checking enabled. This
isolates the dependency declaration limitation without weakening source checks.
