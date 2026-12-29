# ADR 0007 — Driver’s Ed quality attribute reference

**Status:** Implemented for owner review, following approval of the reference proposal. No subsequent milestone is authorized.

## Context

The corpus contains a proposed quality attribute tree, while practice uses a flat vocabulary and explicit, scenario-dependent memberships. Learners need explanations and comparisons alongside classification practice. Another activity does not yet require this content.

## Decision

Keep the reference in Driver’s Ed. The activity publicly exports its reference view and content contract. The learner shell owns reference routes, deep links, document titles, and transitions into practice; the activity validates requested practice focus and owns filtering, explanations, comparisons, and the in-session modal. The shell does not infer classification or quality membership.

The owner selected drill-down browsing in place of expandable tree rows. The index offers family browsing, search, and an alphabetical glossary. Each quality page shows its explanation and immediate subtopics, with ancestor breadcrumbs and a parent link. Standalone navigation uses ordinary anchors at the existing fragment URLs, supporting browser history, reload, bookmarks, and opening another tab. The shell supplies the URL builder and entry-specific document title; the activity supplies the labels, hierarchy, and heading focus. No shell route strings are constructed inside the activity.

The reference navigation prop distinguishes link navigation from local selection. The standalone shell supplies links. The in-session modal uses local selection controls with the same layout, keeping its browsing out of the application route and preserving the active practice session. Entry and index transitions focus their main heading. Search and browse choices remain in memory while moving among standalone reference pages; a reload starts a fresh index search.

On mobile, guide navigation sits at the bottom, matching Driver’s Ed practice. The standalone shell hides its top branding and duplicate activities link; the activity hides its desktop breadcrumbs and reference label. The page starts with the quality title and definition. A fixed bottom bar offers parent navigation, a hierarchy disclosure, and Activities. The shell supplies the Activities destination through the link-navigation contract. Desktop navigation remains above the content. The mobile bar respects safe-area insets and retains 44-pixel controls. The shell reserves space after all page content, including its offline/update controls, so the bar cannot obscure the final controls. The hierarchy disclosure closes with Escape and restores focus to Browse. Within the modal, the guide bar stays inside its scroll container.

Author versioned reference data in `content/drivers-ed/quality-guide.ts`, separately from question evidence and taxonomy versions. Build it into the application for the existing offline lifecycle. Definitions for executable tags must agree with the taxonomy; content checks cover vocabulary coverage, corpus tree coverage, and reference integrity. The additional reference hierarchy is navigation, not a new taxonomy or grading rule.

The reference includes the whole map and glossary, detailed teaching material for all 85 entries, synthetic scenarios with illustrative targets, cross-links, and exact-tag practice actions. The owner authorized completing the 73 previously short entries after the initial twelve lessons. Worked examples use approved opening-stage QA questions and their existing feedback. Do not show bank examples or practice-switching actions in the in-session modal. Existing contextual stages and explicit advance remain unchanged.

Opening the modal preserves the current session and restores focus on close. Reading creates no learning evidence or mastery credit. A practice action opens the normal session chooser with the selected exact tag; it resumes a saved session with that same focus when present. A different focus starts a new session using the existing local persistence behavior. The guide remains independent of the progress store.

The shell consumes the practice query as a one-time entry suggestion, and the activity captures it while local progress loads. Reload then follows the saved session, including when the learner chooses a different focus or mode in the chooser. Reference deep links remain stable; consuming a practice suggestion adds no storage fields or history entries.

## Consequences

Students can browse without starting practice and consult explanations during practice without losing their position. Empty exact-tag pools are explicit, including terms that only have later-stage or defensible QA readings. Broad families do not automatically aggregate descendants. The map explicitly describes its synthesis and scenario-dependent placements, including functional suitability versus the FR answer category.

No shared reference package, new application, storage schema, analytics, external content fetch, or domain platform dependency is introduced. Definitions and teaching content await owner review with this enhancement. Future editing must keep corpus navigation and shared vocabulary aligned. Extract a shared package only when a second authorized consumer requires it.
