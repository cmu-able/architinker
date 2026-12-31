# Approved contrast revisions

All thirteen revisions are approved as `ar-182` through `ar-194`. The owner
approved the wording on 2026-12-31, with editorial notes on five items. Those
notes and their resolutions are retained below. The learner bank now contains
194 approved questions; only the two synthetic fixtures remain drafts.

Each entry preserves its source wording and records the proposed replacement.
The accounting-retention example changes its classification from BC
to QA because the clarified requirement concerns availability after recovery.
The fare example is recast as a commercial-scope restriction; the old
cancellation-entitlement wording could instead be a software domain rule.
AlarmLink-2 and ExclusionRecord-v1 are synthetic interface names for these
scenarios. Mustache and linear interpolation are named existing techniques.

The revisions have complete approved bank records. Authority-allocation
examples may be useful pairs without adding independent transfer evidence.
No assessment or evidence from the preceding 181 approved questions changes
here. The thirteen initial revisions and evidence versions remain at 1.

### R1. Authority to release undated donations

Status: approved. Bank ID: `ar-182`. Inventory: `cx-040`.
Classification: BC. Original intended classification: BC.

Original:

> The food bank’s participation policy requires staff review of donations without recorded use-by dates.

Reviewed wording:

> The food bank’s participation agreement reserves decisions to release donations without a recorded use-by date for its designated safety officer.

Final approved wording:

> Under the food bank’s participation agreement, only its designated safety officer may approve distribution of donations with no recorded use-by date.

Makes organizational decision authority explicit rather than inferring BC from a policy source. It remains a paired authority example; compare ar-066 and ar-126.

Notes: use humanizer for better wording.

Resolution: Replaced the abstract “reserves decisions” wording with an explicit approval role. Decision authority and the missing recorded use-by date condition are preserved.

### R2. Access to retained receipts after archive restoration

Status: approved. Bank ID: `ar-183`. Inventory: `cx-055`.
Classification: QA. Original intended classification: BC.

Original:

> The organization’s accounting agreement requires it to retain eligible receipt records for the agreed retention period.

Revised:

> For the agreed retention period, settled receipts must remain retrievable by authorized auditors after an archive restore.

Changes the proposed label from BC to QA. The source obligation did not establish a business-resource restriction; this revision states availability of retained data under recovery.

### R3. Authority to reopen a loading bay

Status: approved. Bank ID: `ar-184`. Inventory: `cx-074`.
Classification: BC. Original intended classification: BC.

Original:

> The warehouse’s operating agreement prohibits crews from entering a bay marked closed.

Revised:

> The warehouse’s operating agreement allows only the duty safety supervisor to authorize reopening a closed loading bay.

Replaces the broad physical prohibition with an explicit allocation of organizational authority. No software enforcement mechanism is implied.

### R4. A restriction on the fares a retailer may sell

Status: approved. Bank ID: `ar-185`. Inventory: `cx-077`.
Classification: BC. Original intended classification: BC.

Original:

> Under the operator’s fare policy, customers lose their cancellation entitlement at departure.

Revised:

> Under its distribution agreement, the ticket retailer may sell only the partner’s nonrefundable fares.

Reframes the candidate as a restriction on commercial offerings. The original cancellation-entitlement sentence could instead describe a domain rule for software.

### R5. Event-to-tone behavior

Status: approved. Bank ID: `ar-186`. Inventory: `cx-093`.
Classification: FR. Original intended classification: FR.

Original:

> The alert system must provide a distinct audible signal for a shutdown warning and for a maintenance notice.

Revised:

> The alert service must emit a shutdown tone when a shutdown event arrives and a maintenance tone when a maintenance event arrives.

Specifies an event-to-output mapping. It does not claim that operators can distinguish the tones or mandate their wire encoding.

### R6. Budget revision and finance approval

Status: approved. Bank ID: `ar-187`. Inventory: `cx-183`.
Classification: FR. Original intended classification: FR.

Original:

> The service must let a project manager record and revise the development budget.

Reviewed wording:

> The portfolio service must let a project manager submit a revised development budget for finance approval, while keeping the currently approved budget active until finance accepts the revision.

Final approved wording:

> The portfolio service must let project managers submit development budget revisions to finance. The approved budget stays active until finance approves a replacement.

Names the application, approval workflow, and active-version rule rather than adding an isolated budget-editing field.

Note: This should probably be shorter.

Resolution: Shortened the workflow into two sentences while retaining manager submission, the development budget, finance review, and the active-budget rule.

### R7. An alert when infrastructure charges cross a threshold

Status: approved. Bank ID: `ar-188`. Inventory: `cx-196`.
Classification: FR. Original intended classification: FR.

Original:

> The tracking service must let an administrator set a spending alert threshold.

Reviewed wording:

> The tracking platform must let its administrator set a monthly spending threshold and send the on-call owner an alert when accrued infrastructure charges cross it.

Final approved wording:

> The tracking platform must let its administrator set a monthly charge threshold and alert the on-call owner when accrued infrastructure charges exceed it.

Connects the configuration to charge data and a defined alert trigger; it is not merely a threshold-setting control.

Note: Could be shorter.

Resolution: Shortened the alert requirement while retaining administrator configuration, the monthly threshold, accrued infrastructure charges, and the on-call recipient.

### R8. Understanding a bank adapter’s policy rejection

Status: approved. Bank ID: `ar-189`. Inventory: `cx-209`.
Classification: QA. Original intended classification: QA.

Original:

> A processor should be able to understand which supplier restriction blocked a payment without asking a colleague.

Revised:

> When a bank adapter rejects a claim payment, the claims processor should be able to tell from the platform’s explanation which supplier restriction prevented submission.

Names the human role and the downstream rejection source, making the explanation depend on a cross-service decision contract.

### R9. Approved labels in a training-data export

Status: approved. Bank ID: `ar-190`. Inventory: `cx-241`.
Classification: QA. Original intended classification: QA.

Original:

> Independent reviewers should agree that labeled inquiries have been assigned to the correct reference queues.

Reviewed wording:

> For inquiries whose final labels have been approved by policy reviewers, the annotation platform’s training-data export must preserve those approved labels, even when annotators continue revising their working copies.

Final approved wording:

> The annotation platform must preserve policy reviewers’ approved inquiry labels in training-data exports while annotators edit working copies.

Replaces an unspecified human-labeling outcome with software output correctness across approved and working versions.

Note: This is cery long and should be shortened or removed.

Resolution: Shortened the requirement while retaining the annotation platform, policy-reviewer approval, training-data exports, and concurrent edits to working copies.

### R10. A binary interface for audible alarms

Status: approved. Bank ID: `ar-191`. Inventory: `cx-283`.
Classification: TC. Original intended classification: TC.

Original:

> Audible warnings must use the plant’s prescribed tone sequences.

Reviewed wording:

> The alert service must encode sounder commands using the plant’s AlarmLink-2 binary message protocol.

Final approved wording:

> The alert service must send commands to the plant’s audible alarms using the AlarmLink-2 binary protocol.

Uses a synthetic machine interface, rather than treating a human-audible tone pattern as unambiguously technical.

Note: Unsure what "sounder" is.

Resolution: A sounder is a device that produces an audible alarm. Replaced the term with “audible alarms” and “alarm hardware” in learner content; the required binary protocol is unchanged.

### R11. A machine-readable exclusion record

Status: approved. Bank ID: `ar-192`. Inventory: `cx-304`.
Classification: TC. Original intended classification: TC.

Original:

> Exclusion reasons must be recorded using the institute’s prescribed metadata format.

Revised:

> The research platform must write each reading-exclusion record in the archive’s ExclusionRecord-v1 JSON schema, including the reading identifier, exclusion code, and reviewer identifier.

Uses a synthetic named schema consumed by the archive, making the representation restriction explicit.

### R12. A specified method for an isolated data gap

Status: approved. Bank ID: `ar-193`. Inventory: `cx-314`.
Classification: TC. Original intended classification: TC.

Original:

> Missing satellite observations must be handled using the institute’s specified interpolation method.

Revised:

> The algae-analysis pipeline must replace an isolated missing satellite reading with a linear interpolation of the two surrounding valid readings.

Names the missing-data method and its input condition. It does not promise a prediction-accuracy outcome.

### R13. A required explanation-rendering engine

Status: approved. Bank ID: `ar-194`. Inventory: `cx-336`.
Classification: TC. Original intended classification: TC.

Original:

> Recommendation explanations must be generated from the agency’s prescribed explanation templates.

Revised:

> The inquiry assistant must render recommendation explanations through the agency’s existing Mustache template engine.

Specifies an implementation dependency rather than leaving open whether the templates are an editorial content convention.

## Recording the review

The inventory’s `review_statement` and `review_category` contain the final approved
versions. All twenty-nine recommendations from this round now record
`owner_review` as `approved`: the earlier sixteen and these thirteen. No
repeated approval is needed. Original source wording, recommendations,
and mining dispositions are preserved in their existing columns.

## Verification before owner review

`pnpm content:validate` passed for 196 records: 181 approved questions, these
thirteen drafts, and two synthetic fixtures. `pnpm --silent content:build`
compiled 181 approved questions and 190 stages, excluding every draft.
Comparison preserved all 165 prior question records, their evidence, and the
taxonomy. Inventory reconciliation confirmed sixteen approvals, thirteen
pending revision reviews, and preservation of every original inventory field.
The edited Markdown and YAML files were formatted with Prettier, and
`git diff --check` passed. Application and browser suites were omitted under
the owner’s content-only verification preference.

## Approval outcome: 2026-12-31

All thirteen approvals are applied. The five editorial updates preserve the
reviewed requirements: clearer decision authority, shorter budget and alert
wording, a shorter approved-label export requirement, and plain language for
audible alarm devices. The owner’s original notes remain verbatim above.
The typo “apporved” on R10 was interpreted as approval, consistent with its
accompanying editorial note. The next available question ID remains `ar-195`.
