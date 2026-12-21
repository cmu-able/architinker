# Milestone status

| Milestone                    | Status   | Review scope                                                                                                      |
| ---------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| S0 — Repository foundation   | Approved | Workspace, development container, CI, static learner shell, non-playable Driver’s Ed preview, tests, and ADRs     |
| M0 — Driver’s Ed foundation  | Approved | [Synthetic validation and bundle demo](../content/drivers-ed/README.md), taxonomy, schema, CI, and ADR            |
| M1 — Driver’s Ed interaction | Approved | Four-way swipe, buttons, keyboard, feedback and explicit advance, mobile viewport demo, and 16 approved questions |
| M2–M8 — Driver’s Ed          | Deferred | Follow the companion plan after owner review and explicit authorization for the next milestone                    |

The [suite plan](plans/ARCHITINKER-PLAN.md) governs S0. The [Driver’s Ed plan](plans/DRIVERS-ED-PLAN.md) records the activity requirements. S0 preserves both plans as supplied.

The S0 route uses a URL fragment for static hosting. Run `pnpm dev` and open Driver’s Ed to review M1 with the approved bank. The original M1 set contains 16 of the 32 seed items, with four per classification. The current bank contains 34 approved questions after the [corpus reviews](../content/drivers-ed/CORPUS.md#starting-bank). M1 presents the opening stage of each approved question. The authored follow-up stages support M2. The demo is verified in desktop and mobile Chromium, with physical-device testing still pending. Production hosting and institutional privacy decisions remain open.
