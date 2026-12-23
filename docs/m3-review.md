# M3 review — Local progress and offline practice

M3 was approved by the owner on 2026-12-23. M4 remains deferred.

## Review the stack

The local stack builds on `feature/classification-outcome-proof` (PR #20):

1. `feature/m3-session-resume`: IndexedDB, atomic attempt/session saving, pinned
   question metadata, and reload/navigation resume. `pnpm check` passed with 15
   Node tests and 64 browser tests before committing this layer.
2. `feature/m3-storage-recovery`: validated history, database migration, rollback,
   retry, reset, and home resume status. `pnpm check` passed with 15 Node tests and
   82 browser tests before committing this layer.
3. `feature/m3-offline-updates`: PWA cache, static-prefix support, safe activation,
   failed-update recovery, and cross-tab update safety.

Each layer keeps its regression tests. No deployment or analytics transmission
is included. The [local progress ADR](adr/0006-local-progress-and-offline-lifecycle.md)
records ownership and provisional implementation choices.

## Demonstrate persistence

Run `pnpm dev`, then open Driver’s Ed. Choose Focused practice, a filter, and a
session length. Reload to recover those choices, start, classify a statement,
and reload to recover its answer-specific feedback. Use **Back to activities**
and **Resume Driver’s Ed** to return to it.

Stop from feedback, reload the summary, and extend the session. For contextual
stages use `pnpm dev --mode drivers-ed-preview`: answer the storage question,
advance to cancellation, answer, reload, and use **Reveal context**. A reload
during a drag restores the unanswered question. A contextual item still counts
once, and future context stays hidden until explicitly revealed.

On session selection or a summary, expand **Local progress** to read the storage
limitations and try **Reset local progress**. **Keep progress** cancels;
**Delete local progress** removes this activity's saved sessions and attempts.
Choosing another session keeps history.

## Demonstrate offline practice

Run `pnpm build` and `pnpm --filter @architinker/learner preview`. Open the preview
URL and wait for **Offline practice is ready on this browser**. Start, answer,
wait for the local save to finish, disconnect, and reload. Feedback, advancement,
new answers, session summaries, and resume use the cached app without a backend.
The development server intentionally does not register a service worker. Expand
the offline-readiness disclosure to check for updates manually.

Tests use a local server with two synthetic HTML cache revisions under `/course/`
to demonstrate updates. A waiting revision leaves the question and feedback
untouched. After stopping and saving, **Update app** activates it and restores
the summary. Failed cache downloads leave the previous app available offline.
Updating a separate tab does not reload an active contextual item.

## Verification and limits

The first regression reproduced loss of feedback on reload. Later regressions
reproduced missing reset/history/migration behavior, acceptance of invalid saved
positions, loss of failed answers after advancing, missing home resume, missing
offline caching, and missing safe update activation. Tests observe the learner UI
and the progress-store interface using synthetic fixtures and real IndexedDB.
Quota/blocked-storage cases inject failure only at browser API boundaries.

Final verification: `pnpm check` passed with **15 Node tests and 110 browser tests**.
It ran formatting, lint, typecheck, architecture, content validation, both builds,
and desktop/mobile Chromium tests. `git diff --check` passed. The complete check
was rerun after the recovery fixes and stack rebase.

Physical iOS Safari, Android Chrome, installed-PWA behavior, and a full WCAG audit
remain unverified and are still part of M8. Browser storage is device-local and
may be evicted or cleared. Pending or failed writes cannot survive closing the
page; the app reports their status and retains failed answers and their session
in memory across same-page navigation for retry.
No export/import or cross-device synchronization is included.

The Vite tooling compiler alone skips third-party declaration checking for the
pinned PWA/Workbox declaration incompatibilities described in the ADR. All strict
source compiler options remain enabled. Dependency installation reported a
transitive `glob@11.1.0` deprecation warning.

Review follow-up: current-bank selection and stable guide-ID mapping are covered
by content-update fixtures. Reset is exclusive and stays pending when deletion
is blocked; unread storage is protected while memory-only practice survives
navigation after a read failure. The previously resolved first-visit worker
activation fix is retained and verified by an uncontrolled-tab regression.
