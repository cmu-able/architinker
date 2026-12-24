# Milestone status

| Milestone                       | Status   | Review scope                                                                                                      |
| ------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| S0 — Repository foundation      | Approved | Workspace, development container, CI, static learner shell, non-playable Driver’s Ed preview, tests, and ADRs     |
| M0 — Driver’s Ed foundation     | Approved | [Synthetic validation and bundle demo](../content/drivers-ed/README.md), taxonomy, schema, CI, and ADR            |
| M1 — Driver’s Ed interaction    | Approved | Four-way swipe, buttons, keyboard, feedback and explicit advance, mobile viewport demo, and 16 approved questions |
| M2 — Driver’s Ed learning modes | Approved | Quick practice, flexible sessions, contextual stages, and guided, focused, and adaptive entry points              |
| M3 — Persistence/PWA            | Approved | Saved sessions, atomic attempts, storage recovery, offline cache, and safe updates; see the M3 review guide       |
| M4–M8 — Driver’s Ed             | Deferred | Await explicit authorization for the next milestone                                                               |

The [suite plan](plans/ARCHITINKER-PLAN.md) governs S0. The [Driver’s Ed plan](plans/DRIVERS-ED-PLAN.md) records the activity requirements. S0 preserves both plans as supplied.

The S0 route uses a URL fragment for static hosting. Run `pnpm dev` and open Driver’s Ed to practice with the approved bank. The original M1 set contains 16 items, with four per classification. The current bank contains 140 approved questions after the [corpus reviews](../content/drivers-ed/CORPUS.md#starting-bank). The demo is verified in desktop and mobile Chromium, with physical-device testing still pending. Production hosting and institutional privacy decisions remain open.

Driver’s Ed opens to a single **Choose a session** pane. Select a practice mode, choose a length, and use the **Start** button to see the first question. Quick (5) is selected by default. A compact grid offers Quick, Standard (10), Extended (20), and Continuous when more than five questions are available. With five or fewer, the Start button shows the available count. Continuous runs until the learner stops or reaches the end of the bank. Learners can stop from feedback and extend from the summary by up to five unused questions at a time. Extensions keep the same shuffled order.

Run `pnpm dev --mode drivers-ed-preview` to try the synthetic cancellation question. Choose **Reveal context** after the initial feedback, then classify the new statement. The second stage demonstrates defensible feedback and its assumption. A contextual question counts as one item when its final stage is complete. Stopping between stages keeps the next stage available from the summary. The synthetic question is a draft and requires owner approval before it can enter the learner bank.

Answer cards omit the repeated accepted-classification block and lead with a centered **Correct**, **Incorrect**, or **Justifiable** (the display label for a defensible answer). QA results show the question’s authored quality subtype labels when the current stage accepts QA; labels are withheld on earlier non-QA stages. The **Architect’s takeaway** retains the authored lesson and explains that quality clarification with stakeholders establishes what is needed and how to verify it before it guides architectural decisions. These are presentation choices within the existing feedback contract.

Use **Focused practice** in the session pane to choose a classification, quality attribute subtype, or concept. The count, session length, and extensions use the matching pool. Classification matches an accepted label on the opening stage. Subtype choices use tags from questions that accept Quality attribute on the opening stage. Concept choices come from tags present in the bank.

**Guided practice** starts with Function vs quality. Each distinction shows its taxonomy explanation and uses the existing session choices with approved examples for that concept. Learners can jump to any available distinction or select **Next distinction** from the summary. The [version 1 sequence](../content/drivers-ed/guided-practice.ts) skips distinctions that have no examples in the current bank.

**Adaptive practice (preview)** offers the same session lengths and draws from the full shuffled bank. The pane explains that personalized recommendations and spaced review are planned for M4.

**Choose another session** returns from any summary to session selection, where learners can switch modes, filters, or lengths. A new session starts with a fresh shuffle.

M3 is authorized. The stack starts above `feature/classification-outcome-proof`
(PR #20), preserving its Node 26 toolchain and proven classification interface.
The planned layers are `feature/m3-session-resume`,
`feature/m3-storage-recovery`, and `feature/m3-offline-updates`. Each layer keeps
its regression tests and verification with the behavior it introduces.

The first M3 slice saves activity-local session choices, shuffled questions,
question versions, contextual stages, and stage attempts in IndexedDB. Reload
restores the current question, feedback, or summary. Choosing another session
keeps attempt history and uses the current build's content.

The storage-recovery layer adds validated attempt history, a version-1 migration,
atomic rollback and retry, explicit local reset, a home resume link, and visible
storage-failure handling. Synthetic quota and blocked-storage tests keep
classification available when persistence fails.

The final M3 layer uses the planned Vite PWA/Workbox cache and preserves active
items during updates. See [the review guide](m3-review.md) for reproduction steps,
verification results, routine choices, and remaining device checks. M3 was approved by the owner on 2026-12-23; M4 has not started.
