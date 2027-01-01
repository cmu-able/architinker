# Milestone status

## Activity name and incorrect-answer cues — awaiting owner review

The owner requested **Drivers Ed** without an apostrophe on 2027-01-01.
Current UI labels, accessible names, page and manifest descriptions, README,
and matching test expectations use that name. Routes and storage identifiers
are unchanged; historical plans and review records retain their original wording.

After an incorrect answer, accepted categories are highlighted green around
the card and the selected incorrect category uses the existing orange incorrect
palette. Feedback also names the accepted categories, and buttons have accessible
descriptions so color is not the only cue. Only the current stage's accepted
categories are shown; later context and defensible-answer treatment are unchanged.
The highlights clear with the next question or stage. Regression expectations
have been updated. See the final UI verification record below.

## Viewport layout and dialog controls — awaiting owner review

The owner requested icon-only toolbars, cards that remain between the toolbars,
and fixed × close buttons on 2027-01-01. Toolbar buttons retain accessible names
and tooltips. The activity shell now uses the dynamic viewport height with
reserved toolbar and safe-area space. Question, feedback, session, and summary
cards contain their own overflow instead of extending the page. Bounded warning
regions preserve room for the card. Short landscape layouts abbreviate the side
answer labels to FR and QA while preserving their full accessible names.

Overflowing statements allow vertical touch scrolling inside the card; the
Business and Technical constraint buttons remain available. Horizontal swipes,
mouse dragging, arrow keys, and answered-card review retain their existing
behavior. A resize observer updates this presentation choice when content or
viewport size changes; no learning or saved-session fields are added.

Progress, Help, Quality guide, and Settings now have an independent, non-scrolling
header with a top-right × button. Their content scrolls below it. The quality
guide's modal topic controls remain outside the scrolling reading area and use
icons. Focus restoration and existing close actions are retained.

Regression coverage has been prepared for portrait, landscape, and desktop
frames, scrolling feedback, icon-only controls, and pinned close buttons.
Checks were initially deferred at the owner's request; see the final UI
verification record below. [ADR 0009](adr/0009-global-and-activity-toolbars.md)
records the updated layout choices.

## Activity toolbars and card review — awaiting owner review

The owner requested global tools at the top and activity tools at the bottom on
2027-01-01, with desktop equivalents and progress available at any time. The top
bar has a left arrow with the ArchiTinker icon, the centered Driver’s Ed icon,
and app settings. The activity's bottom bar has a steering-wheel Quality guide
button using the supplied `drivers.svg`, a chart icon for Progress, and Help.
Global navigation also appears on standalone quality-guide pages; their bottom
navigation retains topic Back and Browse controls.

App settings contain offline availability and update controls. Update activation
keeps its existing saved session-boundary requirement. Notices remain visible;
local progress reset stays in Driver’s Ed Help. Progress opens the existing
category and concept summaries from session selection, a question, feedback,
statement review, or a completed session, with save and history warnings.

The owner approved flip buttons and swipes on answered cards. Feedback appears
after submission; **View statement** and **View answer**, or a horizontal drag,
switch the face. Desktop users can drag with the mouse or activate the buttons
by keyboard. Classification directions remain unchanged on unanswered cards.
Flips do not resubmit, advance, or reveal later context. Reduced motion disables
rotation and tilt. Review state is transient; saved answers restore as feedback.

[ADR 0009](adr/0009-global-and-activity-toolbars.md) records module ownership,
the optional guide-icon URL, tool placement, and reversible animation choices.
The shell uses the activity's public exports. No grading, learning-evidence,
persistence, privacy, deployment, or later-milestone work is introduced.

New and adjusted browser regressions cover toolbar placement, global settings,
progress throughout practice, unchanged answers after review, mouse dragging,
reduced motion, focus restoration, guide navigation, and update safety. Checks
were initially deferred at the owner's request; see the final UI verification
record below.

## Home screen design — awaiting owner review

On 2027-01-01 the owner supplied a home-screen design with a flat dark
background, a two-line heading, and one Driver’s Ed card with a full-width
**Open** action. The implementation follows that layout. A saved session uses
the same action labeled **Resume**; its existing recovery behavior is retained.
The direct quality-guide shortcut and concept overview are removed from the
home card. Quality browsing and mastery remain available inside Driver’s Ed.

The shell continues to own navigation and offline lifecycle. The activity's
existing progress overview accepts an optional `showMastery` presentation flag
so the home screen can retain unsaved-answer and unavailable-history warnings
without showing the mastery panel or a routine loading message. The default
preserves its existing presentation. Offline settings and update warnings are
unchanged. These are reversible presentation changes within approved scope.

Browser regressions have been updated for the single action, its full width,
in-activity progress access, guide browsing, and pending-answer recovery.
Checks were initially deferred at the owner's request, including the usual
initial failing test. The owner subsequently authorized final checks and PR
submission; see the final UI verification record below.

## Final UI verification — 2027-01-01

After the owner authorized final checks and PR submission, `pnpm check` passed
against the latest `main`: formatting, lint, strict TypeScript, architecture
boundaries, content validation, all 39 unit/content/architecture tests, both
production and synthetic-preview builds, and all 300 desktop/mobile Chromium
tests (2.2 minutes). Commands used the repository's pinned Node 26.15.1.

The initial full run reproduced a reduced-motion drag regression: optimized CSS
still allowed drag translation and review rotation. The CSS fix and browser
regressions verify stable geometry during reduced-motion dragging while release
still flips the card. The obsolete external-page-scroll expectation now verifies
touch scrolling inside feedback while both toolbars and the card remain visible.
Corpus traversal uses reduced motion; dedicated interaction tests retain motion
coverage. The focused swipe, toolbar-review, and corpus run passed all 160 tests
before the final integrated run. Initial failure-first checks were deferred at
the owner's request during UI iteration.

Home, question, incorrect feedback, progress, help, and quality-guide screenshots
were reviewed at mobile and desktop sizes. The shell/activity diff was reviewed
against ADRs 0002 and 0003. The existing bundle-size advisory remains;
physical-device testing is pending. No deployment or next milestone is included.

## Practice help dialog — awaiting owner review

The owner requested a single **?** help control on 2026-12-31. Driver’s Ed now
keeps answer guidance, adaptive question-selection explanations, and progress
information in one modal dialog. The practice screen no longer shows **Why this
question?**, **Local progress**, **How to answer**, or the first-question input
hint. Directional answer buttons and live swipe previews remain available.

Help opens from the activity’s resource row beside **Quality guide**. It leaves
the current question, contextual stage, feedback, and URL unchanged. Closing it
with **Close help** or Escape restores focus to the **?** button. Native modal
behavior keeps background controls inactive. The humanizer review covered the
three help sections and related usage notes.

The activity owns the help presentation and state; shell navigation and offline
lifecycle are unchanged. The existing rendered save-status contract remains
available to browser tests while help is closed. Save failures and retry actions
stay visible on the practice screen. Confirmed progress reset remains available
from session selection, summaries, and unavailable storage. A reset in progress
keeps help open until it finishes. These are reversible presentation choices
within approved scope, with no changes to question content or learning policy.

Verification on 2026-12-31: the new browser regression first failed on the
missing **Help** button. `pnpm check` passed formatting, lint, strict TypeScript,
architecture boundaries, content validation, all 39 unit/content/architecture
tests, both builds, and all 286 desktop/mobile Chromium tests. Coverage includes
hidden support content, unchanged question and feedback, retained adaptive
explanations, keyboard dismissal and focus restoration, modal background
inactivity, 44-pixel help targets, saved-session recovery, and confirmed and
blocked resets. Help screenshots at 320 and 375 pixels and the compact summary
were visually reviewed. `git diff --check` passed. The existing bundle-size
advisory remains; physical-device testing is pending.

## Learner UI cleanup — awaiting owner review

The owner authorized the UI cleanup and a humanizer pass on 2026-12-30.
Routine save status now sits inside **Local progress**. Offline readiness and
manual update checks sit inside **App & offline settings**, which opens when
an update is available or something goes wrong. Save failures and retry
controls remain visible. Local reset stays available at the existing session
boundaries and when storage is unavailable.

Answer instructions appear on the first question of each visit. After an
answer, **How to answer** keeps them available during practice. This hint uses
only component state; it adds no browser setting or persisted preference.
Feedback keeps the authored takeaway without appending the same paragraph to
every quality-attribute answer.

The quality guide drops its repeated reference label and content version,
numbers worked examples, and keeps the explanation of illustrative targets
in **About this guide**. Progress recommendations, storage warnings, mastery
rules, practice coverage, and category calculations use plainer wording.
The humanizer review covered the five UI source files changed by this cleanup.
Browser tests now share helpers for rendered save/offline states and question
statements. Named statuses let tests wait independently of explanatory copy
and whether settings are expanded. Failure checks still require a visible
warning; reload and offline tests continue to verify the resulting behavior.
Question-order checks exclude instructions and swipe previews. Explanatory
prose assertions that duplicated behavior checks were removed, and the mobile
summary test restores its scroll position after full-page screenshot capture.
The contributor workflow records these conventions.

Question content, scoring, mastery policy, and offline update behavior are
unchanged. These are reversible presentation choices within the approved
scope; no later milestone is authorized.

Verification on 2026-12-30: the new UI regression first reproduced the
persistent save message. A second failing run confirmed that the shared save
helper requires the named status contract. `pnpm check` then passed formatting,
lint, strict TypeScript, architecture boundaries, content validation, all 39
unit/content/architecture tests, both builds, and all 280 desktop/mobile
Chromium tests. The final mastery wording clarifies the existing review,
domain, and elapsed-time requirements; focused checks were rerun after that
editorial correction. Summary screenshots at 320 and 375 pixels were visually
reviewed. `git diff --check` passed. The existing bundle-size advisory remains;
physical-device testing is still pending.

## Compact session statistics — awaiting owner review

The owner approved the graphical summary on 2026-12-29. Session actions now
appear above four compact category rows. Each row pairs a lighter session bar
with a darker overall bar and visible percentages. Displayed percentages above
80% use green, 50–80% use yellow, and below 50% use red. A category without
eligible evidence has an empty neutral track labeled **Not practiced**, keeping
it distinct from an actual 0% result; overall history remains visible when the
current session did not test that category.

Counts and calculation explanations are available in a collapsed disclosure;
concept mastery and next steps have their own collapsed disclosure. Unsaved
answer warnings remain visible. Scoring, evidence eligibility, mastery,
persistence, and activity boundaries are unchanged. These are presentation
choices within the approved M4 scope; no later milestone is authorized.

Verification on 2026-12-29: the new browser regression first failed on the
missing meters. `pnpm check` passed formatting, lint, strict TypeScript,
architecture boundaries, content validation, all 39 unit/content/architecture
tests, both builds, and all 276 desktop/mobile Chromium tests. Regressions cover
color boundaries, distinct period shades, unpracticed versus zero, saved
overall history across sessions, expandable counts and mastery, and session
actions above the stats. The 320- and 375-pixel screenshots were visually
inspected. `git diff --check` passed. The existing build advisory for a chunk
above 500 kB remains; physical-device testing is pending.

## Quality attribute reference enhancement — awaiting owner review

The owner approved the reference proposal on 2026-12-28 and subsequently authorized detailed lessons for every quality. The implementation adds **Explore quality attributes** on the learner landing screen and **Quality guide** within Driver’s Ed. It includes a searchable family index and alphabetical glossary of 85 detailed teaching entries, related-quality comparisons, stable deep links, approved opening-stage worked examples, and exact-tag focused practice. The reference works offline and leaves grading and learning evidence unchanged.

Feedback quality labels open the corresponding entry in a modal. Return and Escape preserve feedback and restore keyboard focus. In-session reference material omits bank worked examples and session-switching actions. Navigation placement is a synthesis, not a universal taxonomy or inferred practice membership. Initial content and additional vocabulary placements are provisional for owner review.

The owner selected drill-down browsing to replace the tree's expansion controls. Each quality has a full-width reading page with immediate subtopic links, ancestor breadcrumbs, and a parent link. Standalone pages use the existing fragment URLs and native links; the shell supplies URLs and page titles while the activity owns presentation and heading focus. Search and alphabetical browsing remain on the index. The modal uses the same hierarchy with local selection controls, preserving practice and its URL.

Following mobile review, the guide now uses bottom navigation consistently with Driver’s Ed practice. Its mobile page starts with the title and definition; branding, repeated back links, and the reference label no longer occupy the first screen. The bottom bar provides Back, a Browse hierarchy disclosure, and Activities, with safe-area padding and 44-pixel controls. The shell supplies the activities URL. Desktop navigation is unchanged. The mobile regression checks content placement, the bottom-bar position, parent and index navigation, keyboard operation, and return to activities at 375- and 320-pixel widths. It verifies the title begins within 24 pixels of the top, the first teaching section is visible without scrolling, and Back retains a 44-pixel target. Both compact screenshots were visually inspected. An offline regression reproduced the bar covering the final status control; reserving space at the shell level fixed the overlap, and the final full check passed.

All 73 previously short entries now include stakeholder wording, a quality requirement, common confusions, clarification questions, a six-part measurable scenario, architectural implications, and tradeoffs. The humanizer skill guided the language review. The original twelve lessons, definitions, hierarchy, and practice membership remain unchanged by this expansion. New scenarios are synthetic teaching material with illustrative targets and await owner review; they are not additions to the approved practice bank. A content regression rejects entries with missing or incomplete lessons.

See the [authoring and usage notes](../content/drivers-ed/QUALITY-GUIDE.md) and [ADR 0007](adr/0007-quality-attribute-reference.md). The initial browser regression reproduced the missing reference entry point. Subsequent regressions caught and corrected modal focus restoration, the compact chooser layout, and reapplication of the suggested quality after the learner chose a different focus and reloaded.

Verification of all 85 lessons and drill-down navigation on 2026-12-28: `pnpm check` passed formatting, lint, TypeScript, architecture boundaries, content validation, 20 unit/content/architecture tests, production and synthetic-preview builds, and all 244 desktop/mobile Chromium browser tests. The lesson-completeness regression first failed on an unfinished entry, then passed for every entry. The expanded Freshness entry is checked for full scenario rendering at 320 pixels; a duplicated explanation found by the browser check was removed. The browser checks include keyboard navigation, native opening in another tab, parent links, ancestor breadcrumbs, Back/Forward history, unavailable-entry recovery, retained index searches, offline drill-down links, exact-tag practice, modal navigation without changing the practice URL, saved feedback, Return/Escape focus restoration, changed-focus reload, and a 320-pixel layout without horizontal overflow. The drill-down regression first failed on the missing native quality link, then passed after replacing the expansion controls. Desktop and mobile reading pages and the mobile index and parent-page screenshots were visually inspected. `git diff --check` passed. The production build emits a non-blocking advisory for a JavaScript chunk above 500 kB (approximately 950 kB minified); physical-device testing remains pending. No subsequent milestone, deployment, or live-data collection is authorized by this enhancement.

## Existing milestone approvals

| Milestone                       | Status   | Review scope                                                                                                                                      |
| ------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| S0 — Repository foundation      | Approved | Workspace, development container, CI, static learner shell, non-playable Driver’s Ed preview, tests, and ADRs                                     |
| M0 — Driver’s Ed foundation     | Approved | [Synthetic validation and bundle demo](../content/drivers-ed/README.md), taxonomy, schema, CI, and ADR                                            |
| M1 — Driver’s Ed interaction    | Approved | Four-way swipe, buttons, keyboard, feedback and explicit advance, mobile viewport demo, and 16 approved questions                                 |
| M2 — Driver’s Ed learning modes | Approved | Quick practice, flexible sessions, contextual stages, and guided, focused, and adaptive entry points                                              |
| M3 — Persistence/PWA            | Approved | Saved sessions, atomic attempts, storage recovery, offline cache, and safe updates; see the M3 review guide                                       |
| M4 — Driver’s Ed adaptation     | Approved | Owner approved 2026-12-29; five PRs; [M4 review](m4-review.md) records evidence policy, adaptive sessions, learner explanations, and verification |
| M5–M8 — Driver’s Ed             | Deferred | Await explicit authorization for the next milestone                                                                                               |

The [suite plan](plans/ARCHITINKER-PLAN.md) governs S0. The [Driver’s Ed plan](plans/DRIVERS-ED-PLAN.md) records the activity requirements. S0 preserves both plans as supplied.

The S0 route uses a URL fragment for static hosting. Run `pnpm dev` and open Driver’s Ed to practice with the approved bank. The original M1 set contains 16 items, with four per classification. The current bank contains 194 approved questions after the [corpus reviews](../content/drivers-ed/CORPUS.md#starting-bank). The demo is verified in desktop and mobile Chromium, with physical-device testing still pending. Production hosting and institutional privacy decisions remain open.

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
verification results, routine choices, and remaining device checks. M3 was approved by the owner on 2026-12-23; M4 was authorized on 2026-12-27. See [ADR 0008](adr/0008-learning-evidence-and-adaptive-review.md) for the approved direction and reversible implementation choices.

## M4 review gate

M4 implements the owner-authorized evidence policy, intermittent-use review
schedule, concept mastery, adaptive selection, learner explanations, and
per-category completion progress. See
[the M4 review](m4-review.md) for stack order, verification, and limitations.
The owner approved M4 on 2026-12-29. M5–M8 remain deferred. The merge uses the existing CI/Pages workflow; live student data collection remains unauthorized.
