# Draft drills from the feedback review

All 154 approved questions and their 163 stages were reviewed on 2026-12-30.
The pass added 382 concrete contrasts to response-specific feedback.
The assessed prompts, credited classifications, assumptions, misconception tags,
quality tags, and stage order are preserved. Published questions `ar-001`
through `ar-140` receive editorial revision increments with their evidence
versions preserved. The fourteen new questions in the open corpus PR remain
at initial revision 1.

## Candidate drills

These twelve candidates are drafts for owner review. They have no bank IDs and
are excluded from the learner bundle and approved-question totals. The proposed
labels are authoring notes. Each candidate needs full answer-specific feedback
and review before entering the bank. The wording comes from the new feedback
contrasts.

These are paired teaching examples near existing questions. They are not yet
independent evidence of transfer. Some repeat a familiar requirement pattern;
review their distinct learning value before allocating an ID. None exactly
matches an assessed statement in the current bank, but semantic overlap still
needs review.

### Regulatory evidence export

Status: draft. Proposed classification: FR. Source: ar-010, FR feedback.

> The product must let a compliance officer export the evidence needed for a regulatory submission.

A compliance-support capability differs from approval as a condition on launch.

### Citation display

Status: draft. Proposed classification: FR. Source: ar-048, FR feedback.

> The assistant must display a policy citation beside each factual claim in its answer.

Displaying citations is functional even when the cited text fails to support a claim. Compare with the existing grounding questions.

### Claimed reader identity display

Status: draft. Proposed classification: FR. Source: ar-137, FR feedback.

> The event viewer must display the reader identifier supplied with each entry event.

Displaying the supplied identifier does not establish its authenticity. Keep this contrast explicit.

### Required adapter framework

Status: draft. Proposed classification: TC. Source: ar-015, TC feedback.

> Every timetable adapter must use the operator’s existing integration framework.

A prescribed integration framework differs from a target for integration effort. Check overlap with existing component mandates.

### Prescribed citation format

Status: draft. Proposed classification: TC. Source: ar-078, TC feedback.

> Field reports must use the institute’s prescribed citation format.

A citation representation mandate differs from support for the cited claim. This is a paired contrast to grounding.

### Required source-authentication mechanism

Status: draft. Proposed classification: TC. Source: ar-137, TC feedback.

> Reader events must use the building’s prescribed source-authentication mechanism.

A prescribed mechanism differs from being able to verify the origin of an event. Name the mechanism before finalizing a standalone drill.

### Limited integration staffing

Status: draft. Proposed classification: BC. Source: ar-015, BC feedback.

> Only one engineer is available for the next partner integration.

A staffing allowance differs from effort required to integrate a component. Clarify the period covered by the allowance.

### Battery purchasing allowance

Status: draft. Proposed classification: BC. Source: ar-079, BC feedback.

> The fieldwork budget covers only one replacement battery per station.

A replacement allowance differs from energy consumption or remaining charge. Preserve the restriction on purchasing.

### Record-sharing agreement

Status: draft. Proposed classification: BC. Source: ar-146, BC feedback.

> The court may exchange records only with organizations covered by its data-sharing agreement.

Organizational eligibility to exchange records differs from a required representation for those records. Avoid implying a software enforcement rule.

### Repeated sign-in information

Status: draft. Proposed classification: QA. Source: ar-017, QA feedback.

> Learners should be able to sign in without repeatedly entering information the university has already verified.

A qualitative usability goal differs from a mandated identity provider. Agree which information is already verified.

### Encoded-video readability

Status: draft. Proposed classification: QA. Source: ar-029, QA feedback.

> Viewers should be able to read small on-screen labels after the video has been encoded.

Readable labels provide a visual-quality outcome alongside the prescribed video format. Define viewing conditions.

### Country recognition after a network change

Status: draft. Proposed classification: QA. Source: ar-032, QA feedback.

> Country detection should correctly recognize entitled viewers even when they change networks during playback.

Accuracy under a network change can contrast with a playback eligibility rule. Resolve the reference country and legitimate travel cases.

## Coverage of the feedback review

Every approved item, `ar-001` through `ar-154`, has at least one added
contrast, including all nine later stages. Each contrast names the corresponding
category and supplies a concrete hypothetical requirement in the same working
context. Examples are added where they teach a plausible distinction; the
review does not require a contrived example for every option. Credited
alternatives retain their explanations and receive examples where useful.

Early-stage feedback avoids quoting the later assessed prompt from its own
question. For instance, the staffing-agreement openings use other staff-facing
capabilities as FR contrasts; they leave software enforcement for the context
reveal. The first conversion-rerun stage uses protection from editing mistakes
as its QA contrast, preserving developer testability for the later stage.

## Verification

`pnpm content:validate` passed for 156 records, including the two synthetic
drafts. `pnpm --silent content:build` compiled 154 approved questions. Comparison
with the previous bank confirmed 382 added feedback contrasts and preservation
of assessed statements, credited answers, assumptions, misconceptions, evidence,
quality tags, question and stage IDs, stage order, and taxonomy. Only the
published questions received editorial revision increments. No contrast quotes
a later assessed prompt from its own question. The edited files were formatted
with Prettier, and `git diff --check` passed. Application and browser suites
were omitted under the owner’s content-only verification preference.
