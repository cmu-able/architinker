# ADR 0009 — Global navigation and activity tools

**Status** Proposed for owner review. Verification results are recorded in
[milestone status](../milestones.md).

The owner requested separate global and activity toolbars on 2027-01-01, plus
card review and a progress tool available throughout practice. The desktop layout
uses the same ownership and placement as the mobile layout.

The learner shell owns the top toolbar: a left-arrow return link containing the
ArchiTinker icon, a centered Driver’s Ed identity link, and app settings. The
identity link returns from a standalone quality entry to Driver’s Ed. Settings
contain the existing offline availability and app-update controls. Native modal
behavior prevents an open settings dialog from submitting a classification.
Update checks can run during practice; activation still waits for the activity's
existing saved selection or summary boundary. Update and failure notices remain
visible outside the dialog. No preferences, accounts, analytics, or storage
settings are invented for this layout.

Driver’s Ed owns its fixed bottom toolbar, guide and help dialogs, and the new
progress dialog. The toolbar has icon-only Quality guide, Progress, and Help
controls with accessible names and tooltips. The shell supplies the base-aware
URL of `drivers.svg`
through an optional activity prop; the activity does not import shell files or
assume a deployment path. The existing public guide navigation no longer accepts
an app-exit link: return-to-ArchiTinker navigation belongs to the shell. Topic
Back and Browse controls remain part of the guide.

Progress is available during session selection, an unanswered question, feedback,
statement review, and a summary. It displays the existing activity-owned category
and concept views with the same evidence rules and save warnings. Opening and
closing tools preserves the current response, stage, and card face. Local reset
stays in Help with its existing confirmation and session-boundary restrictions.

After classification, feedback is the default card face. View statement and View
answer controls, or a horizontal drag, rotate between the two faces. Desktop
users can drag with the mouse or use the buttons and keyboard. The original four
swipe and arrow-key classifications apply only to unanswered cards. When a long
statement overflows, vertical touch gestures scroll inside the card; its Business
and Technical constraint buttons remain available. Horizontal swipes, mouse
dragging, and keyboard classification are retained. A review
swipe needs the existing 48-pixel minimum and 1.5 dominant-axis ratio; vertical
movement remains available for scrolling answered content. Subthreshold,
diagonal, and canceled review drags leave the face unchanged.

Card turns and drag previews are transient presentation state. They do not enter
the saved session snapshot, submit another response, reveal a later stage, or
advance the question. Reloading a committed answer restores its feedback face.
The hidden face is inert and excluded from accessibility navigation; focus moves
to the revealed face. Dialog dismissal restores its triggering control. Rotation
uses a 420 ms transition; reduced-motion settings remove the transition and drag
tilt. These timings and toolbar styling are reversible presentation defaults.

The shell uses the dynamic viewport height and reserves bottom space for the
activity toolbar, including device safe areas. The top and bottom toolbars are
visible together on mobile and desktop. Card frames fit the space between them;
overflow scrolls inside the question, feedback, session, or summary card. Notices
have a bounded scroll region so they cannot displace the card off screen. On
short screens the side answer buttons show FR and QA while retaining their full
accessible names.

Progress, Help, Quality guide, and global Settings use a non-scrolling header
with a top-right × button and a separately scrolling body. Close buttons retain
accessible action names and a minimum 44-pixel target. The guide's modal topic
controls also sit outside its scrolling reading content and use icons.

The activity owns its
interaction and presentation; evaluation, selection, and persistence semantics
are unchanged. No shared package or generalized activity framework is added.

The owner initially deferred checks, then authorized final verification and PR
submission. Browser regressions cover desktop and mobile toolbar placement,
modal focus and preserved state, progress in every practice phase, card review,
reduced motion, and safe updates. See the milestone verification record for
commands, results, and remaining physical-device validation.
