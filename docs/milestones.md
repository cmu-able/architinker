# Milestone status

| Milestone                       | Status      | Review scope                                                                                                      |
| ------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------- |
| S0 — Repository foundation      | Approved    | Workspace, development container, CI, static learner shell, non-playable Driver’s Ed preview, tests, and ADRs     |
| M0 — Driver’s Ed foundation     | Approved    | [Synthetic validation and bundle demo](../content/drivers-ed/README.md), taxonomy, schema, CI, and ADR            |
| M1 — Driver’s Ed interaction    | Approved    | Four-way swipe, buttons, keyboard, feedback and explicit advance, mobile viewport demo, and 16 approved questions |
| M2 — Driver’s Ed learning modes | In progress | Flexible sessions and contextual stages                                                                           |
| M3–M8 — Driver’s Ed             | Deferred    | Follow the companion plan after owner review and explicit authorization for the next milestone                    |

The [suite plan](plans/ARCHITINKER-PLAN.md) governs S0. The [Driver’s Ed plan](plans/DRIVERS-ED-PLAN.md) records the activity requirements. S0 preserves both plans as supplied.

The S0 route uses a URL fragment for static hosting. Run `pnpm dev` and open Driver’s Ed to review M1 with the approved bank. The approved M1 set contains 16 of the 32 proposed items, with four per classification. The demo is verified in desktop and mobile Chromium, with physical-device testing still pending. Production hosting and institutional privacy decisions remain open.

Driver’s Ed opens to a single **Choose a session** pane. Choose a length and use the **Start** button to see the first question. Quick (5) is selected by default. A compact grid offers Quick, Standard (10), Extended (20), and Continuous when more than five questions are available. With five or fewer, the Start button shows the available count. Continuous runs until the learner stops or reaches the end of the bank. Learners can stop from feedback and extend from the summary by up to five unused questions at a time. Extensions keep the same shuffled order.

Run `pnpm dev --mode drivers-ed-preview` to try the synthetic cancellation question. Choose **Reveal context** after the initial feedback, then classify the new statement. The second stage demonstrates defensible feedback and its assumption. A contextual question counts as one item when its final stage is complete. Stopping between stages keeps the next stage available from the summary. The synthetic question is a draft and requires owner approval before it can enter the learner bank.
