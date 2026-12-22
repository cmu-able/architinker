# Milestone status

| Milestone                       | Status           | Review scope                                                                                                      |
| ------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| S0 — Repository foundation      | Approved         | Workspace, development container, CI, static learner shell, non-playable Driver’s Ed preview, tests, and ADRs     |
| M0 — Driver’s Ed foundation     | Approved         | [Synthetic validation and bundle demo](../content/drivers-ed/README.md), taxonomy, schema, CI, and ADR            |
| M1 — Driver’s Ed interaction    | Approved         | Four-way swipe, buttons, keyboard, feedback and explicit advance, mobile viewport demo, and 16 approved questions |
| M2 — Driver’s Ed learning modes | Ready for review | Quick practice, flexible sessions, contextual stages, and guided, focused, and adaptive entry points              |
| M3–M8 — Driver’s Ed             | Deferred         | Follow the companion plan after owner review and explicit authorization for the next milestone                    |

The [suite plan](plans/ARCHITINKER-PLAN.md) governs S0. The [Driver’s Ed plan](plans/DRIVERS-ED-PLAN.md) records the activity requirements. S0 preserves both plans as supplied.

The S0 route uses a URL fragment for static hosting. Run `pnpm dev` and open Driver’s Ed to practice with the approved bank. The original M1 set contains 16 items, with four per classification. The current bank contains 120 approved questions after the [corpus reviews](../content/drivers-ed/CORPUS.md#starting-bank). The demo is verified in desktop and mobile Chromium, with physical-device testing still pending. Production hosting and institutional privacy decisions remain open.

Driver’s Ed opens to a single **Choose a session** pane. Select a practice mode, choose a length, and use the **Start** button to see the first question. Quick (5) is selected by default. A compact grid offers Quick, Standard (10), Extended (20), and Continuous when more than five questions are available. With five or fewer, the Start button shows the available count. Continuous runs until the learner stops or reaches the end of the bank. Learners can stop from feedback and extend from the summary by up to five unused questions at a time. Extensions keep the same shuffled order.

Run `pnpm dev --mode drivers-ed-preview` to try the synthetic cancellation question. Choose **Reveal context** after the initial feedback, then classify the new statement. The second stage demonstrates defensible feedback and its assumption. A contextual question counts as one item when its final stage is complete. Stopping between stages keeps the next stage available from the summary. The synthetic question is a draft and requires owner approval before it can enter the learner bank.

Use **Focused practice** in the session pane to choose a classification, quality attribute subtype, or concept. The count, session length, and extensions use the matching pool. Classification matches an accepted label on the opening stage. Subtype choices use tags from questions that accept Quality attribute on the opening stage. Concept choices come from tags present in the bank.

**Guided practice** starts with Function vs quality. Each distinction shows its taxonomy explanation and uses the existing session choices with approved examples for that concept. Learners can jump to any available distinction or select **Next distinction** from the summary. The [version 1 sequence](../content/drivers-ed/guided-practice.ts) skips distinctions that have no examples in the current bank.

**Adaptive practice (preview)** offers the same session lengths and draws from the full shuffled bank. The pane explains that personalized recommendations and spaced review are planned for M4.

**Choose another session** returns from any summary to session selection, where learners can switch modes, filters, or lengths. A new session starts with a fresh shuffle.
