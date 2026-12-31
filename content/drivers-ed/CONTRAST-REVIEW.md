# Drills mined from the feedback review

The feedback pass covered the 154-question bank and its 163 stages on 2026-12-30.
The pass added 382 concrete contrasts to response-specific feedback.
The assessed prompts, credited classifications, assumptions, misconception tags,
quality tags, and stage order are preserved. Published questions `ar-001`
through `ar-140` receive editorial revision increments with their evidence
versions preserved. The fourteen questions from the initial batch remain at initial revision 1,
as do the eleven newly approved mined drills.

## Candidate drills

The owner reviewed the twelve candidates. Eleven are approved and have entered
the bank as `ar-155` through `ar-165`. The citation-format and
source-authentication questions were approved after revision. The
encoded-video readability candidate was rejected as a standalone drill because
its architectural significance was not established. It has no bank ID.

The approved country-recognition candidate was marked “approved, I think” by
the owner. Its assessed wording is preserved. Feedback and refinement notes
call for an agreed country and entitlement reference rather than assuming that
every network change changes a viewer’s rights. Both approved QA drills now
explain their cross-component architectural consequences separately from their
classification.

These are paired teaching examples near existing questions. Independent
transfer value has not been established. The owner’s original comments below
are retained. Both revised TC statements are approved and included in the learner bundle.

### Regulatory evidence export

Status: approved. Proposed classification: FR. Source: ar-010, FR feedback.

Bank ID: `ar-155`.

> The product must let a compliance officer export the evidence needed for a regulatory submission.

A compliance-support capability differs from approval as a condition on launch.

### Citation display

Status: approved. Proposed classification: FR. Source: ar-048, FR feedback.

Bank ID: `ar-156`.

> The assistant must display a policy citation beside each factual claim in its answer.

Displaying citations is functional even when the cited text fails to support a claim. Compare with the existing grounding questions.

### Claimed reader identity display

Status: approved. Proposed classification: FR. Source: ar-137, FR feedback.

Bank ID: `ar-157`.

> The event viewer must display the reader identifier supplied with each entry event.

Displaying the supplied identifier does not establish its authenticity. Keep this contrast explicit.

### Required adapter framework

Status: approved. Proposed classification: TC. Source: ar-015, TC feedback.

Bank ID: `ar-158`.

> Every timetable adapter must use the operator’s existing integration framework.

A prescribed integration framework differs from a target for integration effort. Check overlap with existing component mandates.

### Prescribed citation format

Status: approved after revision. Proposed classification: TC. Source: ar-078, TC feedback.

> Field reports must use the institute’s prescribed citation format.

A citation representation mandate differs from support for the cited claim. This is a paired contrast to grounding.

Comment: let's invent or use a citation format. It's not clear to me that a format (e.g., IEEE format) is a TC.

Approved revision (`ar-164`):

> The research platform must export field-report citation metadata in CSL-JSON, a machine-readable citation data format required by the institute’s archive.

A human-readable bibliography style alone leaves the technical representation
unclear. The revision fixes an exchange format consumed by another software
system. It preserves the archive motivation while making the technical
restriction explicit. The owner approved this revision on 2026-12-30.

### Required source-authentication mechanism

Status: approved after revision. Proposed classification: TC. Source: ar-137, TC feedback.

> Reader events must use the building’s prescribed source-authentication mechanism.

A prescribed mechanism differs from being able to verify the origin of an event. Name the mechanism before finalizing a standalone drill.

Comment: Similar to above -- can we choose a specific mechanism?

Approved revision (`ar-165`):

> Each entry event must carry an Ed25519 signature produced by its reader, which the access-control service verifies using that reader’s enrolled public key.

The revision names a signing algorithm and the enrolled key used to verify its
origin. It constrains reader firmware, the event contract, and the receiving
service. The owner approved this revision on 2026-12-30.

### Limited integration staffing

Status: approved. Proposed classification: BC. Source: ar-015, BC feedback.

Bank ID: `ar-159`.

> Only one engineer is available for the next partner integration.

A staffing allowance differs from effort required to integrate a component. Clarify the period covered by the allowance.

### Battery purchasing allowance

Status: approved. Proposed classification: BC. Source: ar-079, BC feedback.

Bank ID: `ar-160`.

> The fieldwork budget covers only one replacement battery per station.

A replacement allowance differs from energy consumption or remaining charge. Preserve the restriction on purchasing.

### Record-sharing agreement

Status: approved. Proposed classification: BC. Source: ar-146, BC feedback.

Bank ID: `ar-161`.

> The court may exchange records only with organizations covered by its data-sharing agreement.

Organizational eligibility to exchange records differs from a required representation for those records. Avoid implying a software enforcement rule.

### Repeated sign-in information

Status: approved. Proposed classification: QA. Source: ar-017, QA feedback.

Bank ID: `ar-162`.

> Learners should be able to sign in without repeatedly entering information the university has already verified.

A qualitative usability goal differs from a mandated identity provider. Agree which information is already verified.

### Encoded-video readability

Status: rejected as a standalone drill. Proposed classification: QA. Source: ar-029, QA feedback.

> Viewers should be able to read small on-screen labels after the video has been encoded.

Readable labels provide a visual-quality outcome alongside the prescribed video format. Define viewing conditions.

Comment: This is a QA but it is NOT an architecture driver.

Recorded outcome: excluded from standalone drills. The source feedback retains
it as an illustration of QA classification and now states that the sentence
alone does not establish architectural significance. No replacement drill has
been substituted for the rejected one.

### Country recognition after a network change

Status: approved, I think. Proposed classification: QA. Source: ar-032, QA feedback.

Bank ID: `ar-163`.

> Country detection should correctly recognize entitled viewers even when they change networks during playback.

Accuracy under a network change can contrast with a playback eligibility rule. Resolve the reference country and legitimate travel cases.

## Coverage of the feedback review

Every item in the original feedback pass, `ar-001` through `ar-154`, has at least one added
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

## Verification of the feedback pass

`pnpm content:validate` passed for 156 records, including the two synthetic
drafts. `pnpm --silent content:build` compiled 154 approved questions. Comparison
with the previous bank confirmed 382 added feedback contrasts and preservation
of assessed statements, credited answers, assumptions, misconceptions, evidence,
quality tags, question and stage IDs, stage order, and taxonomy. Only the
published questions received editorial revision increments. No contrast quotes
a later assessed prompt from its own question. The edited files were formatted
with Prettier, and `git diff --check` passed. Application and browser suites
were omitted under the owner’s content-only verification preference.

## Candidate review outcome

At the end of the first candidate review, the learner bank contained 165
approved questions. Its only drafts were
the two synthetic fixtures. Both revised TC questions have approval metadata.
The rejected video-readability candidate has no bank ID and is excluded from
the approved total. The next available ID is `ar-166`.

Final candidate verification: `pnpm content:validate` passed for all 167 records,
and `pnpm --silent content:build` compiled 165 approved questions and 174 stages.
Comparison confirmed eleven additions, two excluded synthetic fixtures, and
three intended source-feedback clarifications. All previous assessed statements,
credited answers, assumptions, evidence versions, and taxonomy are preserved.
The six edited files were formatted with Prettier, and `git diff --check` passed.
No application or browser suite was run for this content-only follow-up.

## Further mining

The [next draft shortlist](CONTRAST-SHORTLIST.md) and
[complete contrast inventory](CONTRAST-INVENTORY.csv) cover the remaining
feedback examples after this review. They distinguish exact matches, overlapping
credited readings, and candidates with a different learning boundary. Eight
proposals remain drafts without bank IDs. The approved bank is unchanged.

## Bulk inclusion review

The owner approved the sixteen inclusion recommendations and requested revised
wording for the thirteen candidates marked `revise`. The approvals are saved
as `ar-166` through `ar-181`; the revisions are drafts `ar-182` through `ar-194`.
[The revised candidate document](CONTRAST-REVISIONS.md) preserves original and
proposed wording, including the retention example’s proposed change from BC
to QA. The inventory records owner decisions separately from recommendations.

The approved total is now 181. Thirteen new candidate drafts and two synthetic
fixtures are excluded from the learner bundle. The rejected video-readability
drill remains excluded. The next available ID is `ar-195`.

## Revised candidates approved: 2026-12-31

The owner approved all thirteen revisions, including the items with wording
notes. They are now approved as `ar-182` through `ar-194`. The notes were applied
without changing the reviewed meaning: decision authority is clearer, the two
budget-related requirements and label-export requirement are shorter, and
“sounder” is replaced with “audible alarms” in learner content. The
[approval record](CONTRAST-REVISIONS.md) retains the original notes and final
wording. The bank now has 194 approved questions and only the two synthetic
draft fixtures. The rejected video-readability drill remains excluded.
