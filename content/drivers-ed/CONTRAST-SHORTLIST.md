# Shortlist and inclusion decisions

The owner approved all sixteen inclusion recommendations: the eight priority
items below and eight further inventory examples. They are saved as `ar-166`
through `ar-181`. The [thirteen revised candidates](CONTRAST-REVISIONS.md) were also approved,
with editorial notes applied, as `ar-182` through `ar-194`. The learner bank now
contains 194 approved questions and two synthetic draft fixtures. The next available ID is `ar-195`.

The inventory results below describe the earlier 165-question mining snapshot.
They are retained as the provenance for the recommendations. Approval outcomes
and final or revised wording are recorded separately in the inventory.

## Inventory result

The `corpus-165-mined-reviewed` snapshot contained 382 contrast instances
from the full feedback pass. After case, punctuation, and apostrophe
normalization, these produce 378 distinct wordings paired with their intended
classification. Only four occurrences are exact repetitions of another
contrast. Sixteen distinct wordings exactly match an approved assessed stage;
eleven of those are the mined drills just approved as `ar-155` through
`ar-165`. The other five were already present in the earlier bank.

The extraction covers the quoted contrasts added to `ar-001` through `ar-154`,
including their contextual stages and the subsequently clarified examples.
All 165 approved questions and their stages were comparison targets. The later
drills’ own feedback is outside this 382-instance inventory.

[The complete inventory](CONTRAST-INVENTORY.csv) records every distinct wording,
its response category, all source question and stage IDs, and its disposition.
The rows account for all 382 instances. Contrast IDs such as `cx-214` identify
rows in this snapshot; they are not bank question IDs.

| Disposition                                          | Distinct wordings |
| ---------------------------------------------------- | ----------------: |
| Already an assessed statement                        |                16 |
| Operation, rule, or credited reading already covered |                63 |
| Previously rejected by the owner                     |                 1 |
| Shortlisted as drafts                                |                 8 |
| Alternate setting for a shortlisted draft            |                 1 |
| Needs classification context                         |                 4 |
| Retain in feedback; not prioritized                  |               285 |

The sixteen overlap groups collect close paraphrases, narrower capabilities,
and alternate settings. They are review aids, not equivalence proofs. In
particular, moving a requirement to another domain does not establish
independent transfer, and removing a measure does not change QA into FR.
Unselected examples remain available in feedback and in the inventory.

## Inclusion recommendations

The inventory now has `include_recommendation` and `recommendation_reason`
columns. These record the assistant’s assessment of adding a standalone drill; they do
not record owner approval. The earlier `disposition` column
preserves the mining result and shortlist priority.

| Recommendation | Meaning                                                                                            | Rows |
| -------------- | -------------------------------------------------------------------------------------------------- | ---: |
| `include`      | Worth adding after owner review; use the refined wording where the reason refers to S1 through S8. |   16 |
| `revise`       | Clarify the wording, classification, or architectural connection before deciding.                  |   13 |
| `skip`         | Keep as feedback, reuse the existing drill, or respect the recorded rejection.                     |  349 |

The sixteen recommendations include the eight priority items below and eight
further examples. The additional cases cover dependency-response replay,
automatic request assignment, gateway propagation time, confidentiality in
diagnostic logs, payment interoperability, outage-alert timeliness, measurement
under voltage variation, and recognition of worn labels. Each has its own
reason in the inventory. They are now included in the sixteen approved additions.

An `include` recommendation does not establish independent transfer. A `skip`
recommendation applies to the current wording and coverage; it does not make
the example invalid as feedback. Owner decisions are recorded in the separate `owner_review` column. For S1 through S8, review the refined statements below because
the inventory preserves their original feedback wording.

## Priorities at selection

At selection, the bank had 26 TC, 27 BC, 38 FR, and 74 QA questions by first
accepted opening label. The priority shortlist had two per category. Selection favors a different
boundary or outcome over another named-service mandate, supplier restriction,
or delivery deadline. Architectural significance is stated separately from
classification. These eight are approved paired examples; independent evidence
was not established by the mining pass.

The most direct quality opportunity is authorization after identity has been
verified. Authorization had one selectable opening-stage example before these approvals.
The starvation proposal adds a progress outcome not expressed by the existing
throughput and quota questions. Calibration and rollback each have one
selectable QA example, but their TC and FR counterparts below would not add
QA coverage themselves. These additions do not fill every sparse quality pool. Freshness, provenance, testability, and other thin pools still
need independent scenarios.

## Approved priority questions

### S1. A retired reader with a valid identity

Status: approved. Classification: QA. Inventory: cx-214.
Sources: `ar-138.initial`.
Bank ID: `ar-172`.

> A retired reader must remain unable to contribute new accepted entry events, even when it can still produce signatures that verify against its previously enrolled public key.

Refined from the feedback example.

Learning distinction: Separate authenticity from current authorization. A valid identity or signature does not establish continuing permission to contribute events.

Coverage: Authorization has one selectable opening-stage example, ar-095. This adds a credential-verification boundary rather than another membership-link example.

Architectural consequence: Enrollment state, credential verification, event ingestion, and cached permissions must agree about retirement. Define the treatment of events generated before retirement but delivered later.

Nearest approved examples: ar-095 (expired pantry membership), ar-137 (event authenticity), ar-138 (reader lifecycle operations), ar-140 (occupancy-report correctness), ar-165 (required signing mechanism).

Further specification: QA is accepted. FR is defensible if this is read as an event-rejection rule. Agree on the retirement cutoff and the authority for event time.

### S2. Progress under a continuing queue of large jobs

Status: approved. Classification: QA. Inventory: cx-261.
Sources: `ar-133.initial`.
Bank ID: `ar-174`.

> Small simulation jobs should not wait indefinitely while newly submitted large jobs keep starting.

Refined from the feedback example.

Learning distinction: Distinguish progress and queuing delay for a job class from aggregate throughput and total resource allowances.

Coverage: The bank covers throughput, quotas, and competing workloads, but no assessed statement explicitly requires freedom from starvation under continuing arrivals.

Architectural consequence: Scheduling discipline, admission control, capacity reservations, and queue priorities determine whether smaller jobs eventually start.

Nearest approved examples: ar-101 (batch throughput), ar-118 (coexistence), ar-131 (scratch quotas), ar-134 (organizational allocation).

Further specification: Define small jobs, the arrival conditions, and acceptable waiting. QA is accepted; a specific scheduling rule could supply an FR or TC contrast. Scheduler fairness should not be confused with parity of model error rates across human groups.

### S3. No additional identity-service subscription

Status: approved. Classification: BC. Inventory: cx-069.
Sources: `ar-017.initial`.
Bank ID: `ar-167`.

> The university will not fund another identity-provider subscription.

Verbatim feedback example.

Learning distinction: Distinguish a spending restriction from a mandate to use the university’s existing provider.

Coverage: BC is underrepresented. This is a deliberate contrast to ar-017 that leaves more technical choices open than an explicit provider mandate.

Architectural consequence: Identity integration alternatives must fit the purchasing restriction, but the sentence alone does not require a particular protocol or provider.

Nearest approved examples: ar-017 (required identity provider), ar-006 (development budget), ar-162 (sign-in usability).

Further specification: Clarify whose budget and which period are covered. A solution without another paid subscription is not excluded by this wording.

### S4. Funding for one shared computing platform

Status: approved. Classification: BC. Inventory: cx-059.
Sources: `ar-118.initial`.
Bank ID: `ar-166`.

> The plant has approved funding for one shared computing platform this year.

Verbatim feedback example.

Learning distinction: Separate the resources the organization funds from a mandated deployment arrangement or an outcome for workloads that share resources.

Coverage: BC is underrepresented. The comparison with ar-118 makes business resources versus coexistence explicit.

Architectural consequence: Platform capacity, isolation, hosting, and scheduling alternatives must respect the allowance. The funding sentence alone does not prescribe a container platform or a process topology.

Nearest approved examples: ar-118 (coexistence), ar-022 (operating budget), ar-023 (workload resource efficiency).

Further specification: Clarify what counts as one platform and which costs the funding covers. Avoid silently turning the allowance into a requirement that every workload share one host.

### S5. Granting another team access to a dataset

Status: approved. Classification: FR. Inventory: cx-110.
Sources: `ar-132.initial`.
Bank ID: `ar-169`.

> Dataset owners must be able to grant another research team read-only access to a selected input dataset.

Refined from the feedback example.

Learning distinction: Distinguish a permission-administration capability from the integrity outcome that other teams cannot change protected data.

Coverage: FR is underrepresented relative to QA. This adds a cross-team grant operation alongside the existing isolation outcome.

Architectural consequence: The grant must be represented and enforced consistently by dataset storage, job execution, and access checks. Scope ownership and delegation explicitly.

Nearest approved examples: ar-132 (input integrity), ar-138 (reader administration), ar-135 (allocation workflow).

Further specification: Confirm who owns the dataset and whether grants apply to existing jobs. The action is functional even though it serves security.

### S6. Selecting and activating a prior fraud model

Status: approved. Classification: FR. Inventory: cx-148.
Sources: `ar-103.initial`.
Bank ID: `ar-170`.

> The operations console must let an operator select and activate a previously deployed fraud model.

Verbatim feedback example.

Learning distinction: Distinguish the rollback control from the quality of a rollback, including continued access to pending claims.

Coverage: Rollback has one selectable QA example, ar-103. This is its functional counterpart; it does not add a second rollback-quality example.

Architectural consequence: Model version retention, serving configuration, deployment control, and claim-version associations must support the operation.

Nearest approved examples: ar-103 (rollback with service continuity), ar-100 (maintenance controls), ar-125 (mandated rules engine).

Further specification: Define activation scope and which version serves in-flight claims. The prompt specifies the operation and promises no restoration time or continuity target.

### S7. A specified confidence-calibration method

Status: approved. Classification: TC. Inventory: cx-295.
Sources: `ar-059.initial`.
Bank ID: `ar-180`.

> Before reporting confidence, the permit assistant must apply temperature scaling, a method that rescales model scores using a single fitted parameter.

Refined from the unspecified calibration-method example.

Learning distinction: Distinguish a required calibration method from an outcome relating reported confidence to observed correctness.

Coverage: TC is underrepresented, and confidence calibration has only one selectable QA example, ar-059. This supplies a concrete mechanism contrast without adding a new taxonomy term.

Architectural consequence: The inference pipeline must carry a fitted calibration parameter alongside the compatible model version and apply it before presenting confidence.

Nearest approved examples: ar-059 (calibration outcome), ar-142 (required calculation representation), ar-046 (inference-platform mandate).

Further specification: Confirm that this level of ML terminology is appropriate. Prescribing the method does not guarantee calibration on every later population.

### S8. A separate controller for shutdown warnings

Status: approved. Classification: TC. Inventory: cx-343.
Sources: `ar-115.initial`.
Bank ID: `ar-181`.

> The shutdown-warning service must execute on a controller separate from the controller that drives the main control screen.

Refined from the specified warning-panel example to make the deployment constraint concrete.

Learning distinction: Distinguish a prescribed deployment separation from the outcome that warnings remain useful after the main screen fails.

Coverage: TC is underrepresented. This varies deployment structure rather than adding another named library or exchange-format mandate.

Architectural consequence: The constraint fixes a deployment boundary and affects power, communication, and shared-failure analysis. Two controllers alone do not establish independence from all failures.

Nearest approved examples: ar-115 (warning fault tolerance), ar-021 (required replicas), ar-025 (required safety hardware).

Further specification: Clarify whether separate means separate hardware, failure domain, or both. The proposed wording requires separate controllers but states no warning-delivery or safety target.

## Statements held for context

Four source examples are held for classification context, rather than
automatically promoted under their feedback label:

- cx-040, ar-091 initial: A required human review may describe an organizational participation condition or a domain workflow. The source label alone does not settle the reading.
- cx-055, ar-122 initial: A retention obligation can express a data-handling rule or quality outcome. The fact that it comes from an accounting agreement does not by itself make it BC.
- cx-074, ar-043 initial: The physical operating agreement may constrain organizational activity, while an avoidance outcome or planner exclusion would have another reading. Clarify the obligation and subject.
- cx-077, ar-016 initial: A cancellation-entitlement rule can define domain behavior. State whether this is an organizational operating restriction or a rule the ticketing software must enforce.

These are questions about possible standalone wording. They do not change any
approved answer or source feedback. The readability example rejected by the
owner remains excluded. A later review may select additional variants, but it
should name their new learning value before giving them bank IDs.

## Verification

The inventory reconciles to 378 rows and 382 unique source response branches.
All quoted examples were checked against their recorded question, stage, and
feedback category. The eight shortlisted rows have two proposals per category.
The rejected wording is retained in the inventory with its rejection recorded.

`pnpm content:validate` passed for 167 bank records, and
`pnpm --silent content:build` produced a bundle byte-identical to the prior
165-question bundle during the mining pass. The inclusion-column update preserved every prior inventory field, all 378
rows, and all 382 source occurrences. Every row received a recommendation and
reason. That update left the bank file unchanged. Markdown formatting and `git diff --check` passed. No
application or browser suite was run for these authoring documents. The one-off
extraction and reconciliation scripts remain outside the repository; this
change adds review records rather than authoring software.

## Bulk approval and revision review

The sixteen approvals now have full approved bank records. The thirteen requested revisions were subsequently approved on 2026-12-31.
Their approved records and the applied wording notes are available in
[CONTRAST-REVISIONS.md](CONTRAST-REVISIONS.md). All twenty-nine additions are
included in the learner bundle.

In the inventory, `owner_review` records `approved` for the sixteen additions
and, following the second review, for all thirteen revisions. `bank_question_id`,
`review_statement`, `review_category`, and `revision_note` identify the reviewed
version. Original source statements, source categories, recommendations, and
mining dispositions remain intact. The approved wording and category take precedence over the historical source
label. Original recommendations remain as the assessment of the source wording;
`owner_review` records the subsequent decision on the final revision.
