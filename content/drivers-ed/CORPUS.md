# Driver’s Ed corpus review guide

This working guide proposes coverage and human review criteria for graduate software architecture practice. The learner still chooses among technical constraint (TC), business constraint (BC), functional requirement (FR), and quality attribute (QA). The quality labels below help authors select and compare examples. Classification and architectural significance are separate judgments.

The [review of the first 100 questions](CORPUS-REVIEW.md) records requirement coverage, item-level findings, and priorities for expansion.

## Starting bank

The [original JSON seed](architecture-question-bank.json) contains 32 questions, eight per classification. All 32 have corresponding lowercase IDs in the [YAML bank](bank.yaml), which is the authoring source for the activity. All 32 seed questions are instructor-approved. Expansion questions `ar-033`–`ar-053` extend the coverage. Two synthetic interaction fixtures sit outside these corpus counts.

The seed’s difficulty mix is eight recognition, twelve discrimination, and twelve interpretation questions. Questions `ar-049`–`ar-051` add multi-stage items for deployability, energy efficiency, and integrability. Questions `ar-052` and `ar-053` use stakeholder wording for responsiveness and AI grounding. The corpus has 194 approved items. The approved learner bank has 85 QA, 32 TC, 32 BC, and 45 FR items by the first accepted opening classification. The ambiguous opening of `ar-049` additionally accepts BC, and `ar-131` additionally accepts FR. Track the wider bank by opening classification and review each contextual stage independently.

On 2026-12-20 the owner approved `ar-013`, `ar-026`, `ar-034`, `ar-036`, `ar-040`, `ar-041`, `ar-042`, `ar-049`, and `ar-052` for bank version `m1-calibration`. On 2026-12-21 the owner approved `ar-010`, `ar-011`, `ar-012`, `ar-015`, `ar-025`, `ar-027`, `ar-028`, `ar-037`, and `ar-038` for `m1-calibration-2`. The published links resolve within the approved bank. The following connections are recorded for authoring.

| Approved question                         | Related question                                                    |
| ----------------------------------------- | ------------------------------------------------------------------- |
| `ar-011` account balance confidentiality  | `ar-009` required protocol                                          |
| `ar-037` routing accuracy                 | `ar-046` required inference platform and `ar-047` pilot data budget |
| `ar-061` human review of permit policy    | `ar-039` quality of AI explanations                                 |
| `ar-041` AI auditability                  | `ar-039` quality of AI explanations                                 |
| `ar-049` initial catalog release deadline | `ar-002` retail delivery deadline                                   |

On 2026-12-21 the owner approved the permit-system review batch, `ar-054`–`ar-062`, for bank version `m1-permit-review`. They contrast staffing with a prescribed platform, recoverability with a save-and-reopen feature, and policy review functionality with the quality of human oversight. The batch also covers deployability and confidence calibration. The owner subsequently confirmed approval for all 19 remaining questions discussed in earlier reviews, completing review of the first 62 questions in bank version `m1-reviewed-corpus`.

On 2026-12-21 the owner approved the emergency-housing batch, `ar-063`–`ar-071`, for bank version `m1-housing-review`. It adds examples of data freshness, auditability, grounding, and confidentiality, with a contextual item that turns a clause about approval authority into a rule the placement system enforces.

On 2026-12-21 the owner approved the environmental-research batch, `ar-072`–`ar-080`, for bank version `m1-research-review`. The batch contrasts reproducibility with auditability, robustness with grounding, and a grant obligation with a platform workflow.

On 2026-12-21 the owner approved `ar-081`–`ar-100` for bank version `corpus-100-reviewed`. These questions cover live theater, building operations, food distribution, and network operations. The questions include stakeholder wording for accessibility, fault tolerance, data consistency, inventory accuracy, and observability. The review also distinguishes a site-outage limit during rollout from an operator’s ability to take a service offline.

The interpretation consistency pass uses bank version `corpus-100-interpretation`. It revises 22 questions under the agreed FR/QA rule. Eight receive substantive revision and evidence version 2; fourteen receive editorial revision 2 with evidence version 1. The [review report](CORPUS-REVIEW.md#interpretation-consistency-pass) records the affected questions and verification.

The first wording pass uses bank version `corpus-100-wording`. Twelve editorial revisions vary stakeholder phrasing across three questions per category. Labels, assumptions, feedback, and evidence versions are preserved. The [wording review](CORPUS-REVIEW.md#first-wording-pass) records the prompts and remaining cue imbalance.

On 2026-12-22 the insurance, utilities, and plant-operations batch, `ar-101`–`ar-120`, completed review under the owner's convention that discussed questions are approved. Bank version `corpus-120-reviewed` adds throughput under load, payment integrity, model rollback and drift, service replacement, cross-channel warnings, scalability, co-existence, and failure investigation. The version of `ar-116` that mentions only a trainee's use of color was replaced by the reviewed warning requirement spanning screens, portable panels, and audible alerts.

On 2026-12-22 the expense management, scientific computing, and building-access batch, `ar-121`–`ar-140`, completed review under the owner's convention that discussed questions are approved. Bank version `corpus-140-reviewed` covers minimization, deletion across recovery paths, explanation faithfulness, effective human override, reproducibility on changed hardware, quota interpretation, and event authenticity. Question `ar-131` accepts both QA and FR with explanations, and `ar-136` explicitly describes replacing a vendor integration.

## Completed review: 2026-12-30

The owner reviewed fourteen questions, `ar-141` through `ar-154`, using the
corpus-batch workflow with a humanizer language pass. All are approved under
the established convention that discussed and resolved items are approved.
The batch adds five FR opening examples and three for each other classification
across rail dispatch, irrigation controllers, court document processing, and
library speech kiosks.

The bank preserves the twelve reviewed prompts and the further context for
`ar-148`. The owner identified usability in `ar-141`; feedback retains it
alongside the more specific concern, interpretability. The owner requested
two functional contrasts: software rejection of criminal case files for
`ar-147`, and developer controls for synthetic reruns and intermediate-result
inspection for `ar-148`. They were initially saved only in feedback. After the
owner clarified that these were added questions, they were also saved as
standalone approved items `ar-153` and `ar-154`. The latter explains that
removing a numeric measure alone does not make a quality requirement functional.

Question `ar-148` progresses from a clerk’s selective rerun capability to
developer testability under synthetic inputs and a 30-minute investigation
limit. The later stage credits FR as defensible when its developer operations
are new capabilities. Its quality tags include testability and analysability;
they do not add it to either focused-practice pool because its opening stage
accepts FR. Question `ar-141` adds the first selectable interpretability
example. Other quality additions cover energy per completed survey and
recognition errors across accent groups. No new taxonomy terms were needed.

Bank version `corpus-154-reviewed` contains 154 approved questions and the two
separate synthetic draft fixtures. Opening-stage accepted memberships are
72 QA, 23 TC, 25 BC, and 36 FR. Overlapping accepted labels account for the
extra memberships. There are nine multi-stage questions, counted once each.
Difficulty counts are 22 recognition, 43 discrimination, 80 interpretation,
and 9 contextual reasoning. The next available ID is `ar-155`. No reviewed
items are disputed or awaiting a wording decision.

The older `CORPUS-REVIEW.md` linked above is absent from this checkout; the
bank and mapping inventory supplied the coverage baseline. The owner requested
that checks wait until the batch ends, then narrowed verification to content
validation and bundle compilation. Full application and browser tests are not
part of the final batch verification or PR preparation, as requested by the owner.

Final verification passed with the pinned Node and pnpm versions:
`pnpm content:validate` validated 156 records (154 approved questions and two
synthetic drafts), and `pnpm --silent content:build` compiled the approved
bundle. Comparison with the 140-question baseline confirmed exactly fourteen
additions, with all prior questions and the taxonomy preserved. The five edited
files were formatted with Prettier, and `git diff --check` passed.

## Feedback contrast review: 2026-12-30

The owner requested a review of all approved questions so response-specific
feedback shows concrete nearby requirements for plausible category confusions.
Bank version `corpus-154-contrast-feedback` adds 382 contrasts across all
154 questions and 163 stages. Examples distinguish capabilities from quality
outcomes, required technologies from their motivations, and organizational
restrictions from rules enforced by software. A defensible answer remains
credited; its feedback explains the reading and gives a clearer example where
useful. Initial feedback avoids revealing its own question’s later prompt.

The original 140 questions receive editorial revision increments, preserving
their evidence versions. The fourteen new questions in the open PR retain their
initial revisions. Statements, accepted and defensible labels, assumptions,
misconceptions, quality tags, related-question links, and stage order are
unchanged. The bank still contains 154 approved questions and two synthetic
draft fixtures; practice-pool counts are unchanged.

The [contrast review and draft drill shortlist](CONTRAST-REVIEW.md) records
twelve candidates mined from the feedback. At mining, they had no bank IDs and
were excluded from learner bundles and approved counts. The subsequent review
below records their outcomes. They serve as possible paired examples;
independent transfer value has not been established.

## Mined candidate review: 2026-12-30

The owner approved eleven of the twelve mined candidates, including both
revised technical constraints. They are saved as `ar-155` through `ar-165`,
with three FR, three TC, three BC, and two QA openings. The country-recognition approval was tentative; its original wording
is retained, with the country and entitlement reference identified as a
refinement issue. The two QA additions explain architectural implications for
identity and session integration, and for country checks across playback and
network changes. Classification and architectural significance remain separate.

The owner approved `ar-164` after its revision to a CSL-JSON citation metadata
exchange requirement and `ar-165` after its revision to reader-generated
Ed25519 event signatures verified against enrolled keys. The corresponding
source-feedback examples now name these concrete technical choices. Their assessed source questions, credited
answers, evidence versions, and misconception tags are unchanged. These
refinements belong to the same unreleased editorial revisions in the open PR.

The encoded-video readability candidate is rejected as a standalone drill.
It remains a valid QA illustration; the source feedback now explicitly notes
that its architectural significance is not established. It has no bank ID.
The [review record](CONTRAST-REVIEW.md) preserves the owner’s comments and both
proposed TC revisions.

Bank version `corpus-165-mined-reviewed` has 165 approved questions and two
synthetic draft fixtures. Opening accepted memberships are 74 QA, 26 TC, 28 BC,
and 39 FR, including the existing overlaps. The approved
bank has 22 recognition, 51 discrimination, 83 interpretation, and nine
contextual-reasoning questions. Nine questions have multiple stages; the
approved bank contains 174 stages in total. The next available ID is `ar-166`.
All twelve candidate review decisions are resolved.

Final candidate checks: `pnpm content:validate` passed for 167 records, and
`pnpm --silent content:build` compiled 165 approved questions. Comparison with
the 154-question bank confirmed eleven additions and the three intended feedback
clarifications, with prior assessed content, evidence, and taxonomy preserved.
Prettier and `git diff --check` passed. The owner’s content-only verification
choice continues through commit and PR preparation.

## Remaining contrast shortlist: 2026-12-30

The owner requested deduplication and a shortlist from the remaining feedback
contrasts. The pass inventoried all 382 instances in the current bank. They
produce 378 distinct wordings after case and punctuation normalization. Sixteen
match assessed statements exactly, including the eleven mined drills already
approved. Another 63 overlap operations, rules, or credited readings in existing
questions; that count includes narrower variants and does not assert equivalent
meaning. Sixteen overlap groups help compare related wordings.

The [complete inventory](CONTRAST-INVENTORY.csv) retains each wording, its source
stages, intended category, and disposition. The [draft shortlist](CONTRAST-SHORTLIST.md)
contains eight proposals, two per classification, with explicit learning value,
architectural consequences, nearest approved examples, and unresolved details.
The selection includes authorization after identity verification and progress
under continuing job arrivals. Four policy statements require classification
context before they can become standalone drills. The previously rejected
readability candidate remains excluded.

No learner content, approval status, evidence, taxonomy, or pool membership
changes in this mining pass. All eight proposals are drafts in the review
document, with no bank IDs. The approved total remains 165, the only bank drafts
remain the two synthetic fixtures, and the next available ID remains `ar-166`.
The proposals are paired teaching candidates; independent transfer is not
established by their inclusion in the shortlist.

## Bulk contrast approval and revisions: 2026-12-30

The owner approved all sixteen `include` recommendations. They are saved as
`ar-166` through `ar-181`, using the reviewed priority-shortlist wording
where applicable and the eight additional inventory statements verbatim. The
additions have two BC, four FR, eight QA, and two TC openings. Three QA
questions also credit an FR reading under explicit assumptions. Existing
questions and their evidence are unchanged.

The owner requested revisions, but did not approve the thirteen `revise`
items. They have complete draft records `ar-182` through `ar-194`. The
[revised candidate document](CONTRAST-REVISIONS.md) preserves original and
proposed wording. The retention example is now proposed as QA rather than BC;
its subject is retained access after archive restoration. The fare example
now explicitly limits commercial offerings. Synthetic AlarmLink-2 and
ExclusionRecord-v1 contracts make two intended technical constraints concrete.
These revisions await owner review.

The inventory preserves its original wording, recommendations, and mining
dispositions. New columns record owner review, bank ID, review wording, review
category, and the revision note. Sixteen rows record approval; thirteen record
that revision review is pending. No owner decision is inferred for other rows.

Bank version `corpus-181-contrast-approved` contains 181 approved questions,
thirteen revised candidate drafts, and two synthetic fixtures. Opening
accepted memberships are 82 QA, 28 TC, 30 BC, and 43 FR, including the existing
overlaps. Difficulty counts are 22 recognition, 59 discrimination,
91 interpretation, and 9 contextual reasoning. The approved bank contains
190 stages across 181 questions; nine questions have multiple stages. The
next available ID is `ar-195`. The previously rejected readability drill
remains excluded.

Verification: `pnpm content:validate` passed for 196 records, and
`pnpm --silent content:build` compiled 181 approved questions and 190 stages.
The thirteen revised drafts and two synthetic fixtures are excluded. Comparison
preserved all 165 previous question records, their evidence, and taxonomy.
Inventory reconciliation matched every approval and draft to its bank ID and
review wording while preserving prior inventory fields. Formatting and
`git diff --check` passed. No application or browser suite was run.

## Revised candidates approved: 2026-12-31

The owner approved all thirteen revisions, `ar-182` through `ar-194`.
Wording notes were resolved as editorial changes before the questions’ first
approved release. The authority statement uses a direct approval role. The
budget workflow, spending alert, and label-export statements are shorter while
preserving their conditions and actors. “Sounder” now reads “audible alarms”
in learner content. The original notes and final statements are retained in
the [approval record](CONTRAST-REVISIONS.md).

All twenty-nine decisions from the inclusion round are now recorded as approved
in the inventory. Original source statements, categories, recommendations, and
mining dispositions remain intact; review wording and review category record
the approved versions. The original 181 approved question records, evidence,
and taxonomy are unchanged. The thirteen initial revisions and evidence
versions remain at 1. No pending candidate approval remains in this set.

Bank version `corpus-194-reviewed` contains 194 approved questions and two
synthetic draft fixtures. Opening accepted memberships are 85 QA, 32 TC,
33 BC, and 46 FR, including the two existing overlapping memberships.
Difficulty counts are 22 recognition, 59 discrimination, 104 interpretation,
and 9 contextual reasoning. The approved bank has 203 stages, with nine
multi-stage questions counted once each. The next available ID is `ar-195`.
The rejected video-readability drill remains excluded.

## Target mix

Aim for 400 approved questions, with around 200 requiring a meaningful judgment about context or competing characterizations. The existing difficulty targets still provide a starting allocation. Plan for 80 recognition, 120 discrimination, 120 interpretation, and 80 contextual-reasoning questions. The 80 contextual items and about 120 single-stage items could meet the nuance target. Count nuance independently of difficulty and count a multi-stage question once.

A reviewer credits nuance when they can name the plausible competing interpretation and identify the clause, assumption, or revealed fact that settles the classification or leaves both readings defensible. For QA items, the judgment can also turn on which quality outcome is primary, provided the feedback explains the distinction. A matched pair, a long scenario, or a difficult domain term alone gives no evidence of nuance. Deliberately ambiguous stages should explain which assumptions support the accepted and defensible labels.

As a planning baseline, aim for a roughly balanced four-way opening classification mix, with counts near 100 per category. Use 16 domain groups as a draft coverage map, with an average of 25 questions per group as a planning reference. Rebalance after review based on useful scenarios. Track domain and system type separately so a long list of sectors does not hide a predominance of web applications.

| Domain group                          | Candidate software settings                              |
| ------------------------------------- | -------------------------------------------------------- |
| Healthcare                            | Patient records, appointment systems, care coordination  |
| Finance and insurance                 | Payments, claims, personal banking                       |
| Commerce                              | Checkout, marketplaces, inventory                        |
| Education                             | Learning platforms, assessments, classroom tools         |
| Government and civic services         | Benefits, permits, public libraries                      |
| Justice and legal services            | Court scheduling, records, document review               |
| Freight and logistics                 | Dispatch, warehousing, shipment tracking                 |
| Passenger transportation              | Rail timetables, ticketing, passenger information        |
| Manufacturing                         | Factory scheduling, inspection, industrial controls      |
| Energy and utilities                  | Metering, demand forecasting, outage coordination        |
| Agriculture and food                  | Field sensors, irrigation planning, traceability         |
| Built environment                     | Building controls, facilities, construction coordination |
| Media and culture                     | Streaming, archives, digital publishing                  |
| Telecommunications and infrastructure | Network operations, cloud platforms, developer tooling   |
| Science and environment               | Research pipelines, field monitoring, modeling           |
| Workplace and enterprise              | Collaboration, procurement, employee support             |

Within these groups, vary real-time and embedded systems, offline mobile tools, batch pipelines, integration platforms, and interactive services. Distribute AI-centered scenarios across domains and all four classifications. For example, compare a non-AI record-retrieval service with an AI summarizer in the same workflow, then compare the summarizer’s requirements with an AI forecasting or routing product in a different domain.

## Software Architecture in Practice coverage

Use the fourth edition’s ten dedicated quality-attribute chapters as the initial architecture checklist. Track examples where each quality is the primary outcome, and use matched cases to contrast it with a prescribed tactic or an adjacent quality. [Pearson’s fourth-edition contents](https://www.pearson.com/en-us/subject-catalog/p/Bass-Software-Architecture-in-Practice-4th-Edition/P200000000111).

| Quality           | Starting examples            | Useful distinction                                                                                               |
| ----------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Availability      | `ar-007`, `ar-031`, `ar-042` | Readiness and recovery versus a prescribed redundancy tactic                                                     |
| Deployability     | `ar-049`                     | Operational software rollout versus a project delivery deadline                                                  |
| Energy efficiency | `ar-050`                     | Energy per useful workload versus fixed power hardware or a project budget                                       |
| Integrability     | `ar-051`                     | Effort to incorporate a component versus how well integrated components exchange information (`ar-034`)          |
| Modifiability     | `ar-015`                     | Effort and impact of a change versus the new capability it provides                                              |
| Performance       | `ar-003`, `ar-023`           | Latency, throughput, or resource use versus a delivery deadline or spending restriction                          |
| Safety            | `ar-027`, `ar-043`           | Hazardous outcome and response versus an operator control, a rule the system enforces, or a prescribed mechanism |
| Security          | `ar-011`, `ar-044`           | Confidentiality or integrity outcome versus a mandated protocol                                                  |
| Testability       | `ar-035`                     | Effort to reproduce and observe behavior versus the required behavior itself                                     |
| Usability         | `ar-019`, `ar-039`           | Task success or understanding versus presence of a user-facing feature                                           |

## Proposed quality attribute tree

The learner’s [Quality Attribute Guide](QUALITY-GUIDE.md) makes this map and the practice vocabulary browsable. Its 85 teaching entries and additional navigation placements are an implementation draft for owner review; they do not change question classifications or practice memberships.

This tree gives authors a way to move from broad qualities to more specific outcomes. The main branches draw on ISO/IEC 25010:2023. The tree also places all ten dedicated textbook qualities and adds branches for qualities that matter when AI is central to a system. The placements are a Driver’s Ed proposal. The reference models inform the tree and the coverage checks below. [ISO product quality model](https://www.iso.org/standard/78176.html), [ISO quality tree](https://docs.arc42.org/tips/1-14/), [textbook contents](https://www.pearson.com/en-us/subject-catalog/p/Bass-Software-Architecture-in-Practice-4th-Edition/P200000000111), [NIST AI trustworthiness characteristics](https://airc.nist.gov/airmf-resources/airmf/3-sec-characteristics/).

```text
Quality attributes
├── Functional suitability
│   ├── Functional completeness
│   ├── Functional appropriateness
│   └── Output quality
│       ├── Correctness and accuracy
│       ├── Grounding
│       ├── Output completeness
│       └── Confidence calibration
├── Performance efficiency
│   ├── Performance
│   │   ├── Response time
│   │   ├── Throughput
│   │   └── Capacity
│   └── Resource efficiency
│       ├── Compute and memory efficiency
│       └── Energy efficiency
├── Compatibility and integration
│   ├── Coexistence
│   ├── Interoperability
│   └── Integrability
├── Interaction capability
│   ├── Usability
│   │   ├── Learnability
│   │   ├── Ease of operation
│   │   └── Protection from user error
│   ├── Accessibility and inclusivity
│   └── Understandability of system outputs
│       ├── Explainability
│       └── Interpretability
├── Reliability
│   ├── Availability
│   ├── Faultlessness
│   ├── Fault tolerance
│   ├── Recoverability
│   └── Robustness
├── Security
│   ├── Confidentiality
│   ├── Integrity
│   ├── Authenticity
│   ├── Accountability for security-relevant actions
│   ├── Non-repudiation
│   └── Resistance to attack
├── Maintainability
│   ├── Modifiability
│   ├── Analysability
│   ├── Modularity
│   ├── Reusability
│   └── Testability
├── Flexibility
│   ├── Portability
│   ├── Scalability
│   └── Replaceability
├── Deployment and operation
│   ├── Deployability
│   │   ├── Installability
│   │   └── Rollback capability
│   └── Observability
├── Safety
│   ├── Hazard detection and warning
│   ├── Fail-safe behavior
│   └── Safe integration
├── Privacy
│   ├── Data minimization
│   └── Purpose limitation
├── Transparency and accountability
│   ├── Disclosure of AI use and limitations
│   └── Auditability
│       ├── Decision traceability
│       └── Data and model provenance
└── Fairness
    ├── Parity of relevant error rates
    └── Equity of relevant outcomes
```

**Grounding lives at Functional suitability → Output quality → Grounding.** It asks whether the specified source material supports each claim. Accuracy asks whether the claim is correct against a reference. A claim can faithfully reflect a filing that contains an error. A true claim can lack support in the supplied filings. Traceability asks whether a reviewer can follow the claim back to a source. A traceable citation can still fail to substantiate the claim. Compare the measured criterion in `ar-048` with the stakeholder wording in `ar-053`. [Groundedness and correctness examples](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-llm-evaluation-phase).

Choose the most specific node the statement supports. Use a parent when the concern is broad. Record another branch in feedback when it helps explain a plausible reading. For example, `ar-045` measures accuracy under degraded inputs, so robustness is the primary node. `ar-038` bounds an error-rate gap between language groups, so fairness is primary. `ar-049` uses elapsed time to measure deployability. AI can be central to requirements across the tree, including deployability for model updates and availability when a model dependency fails.

### Applied scenario-dependent mappings

The earlier single-parent placements for freshness, consistency, reproducibility, backward compatibility, and battery endurance are superseded by the scenario mappings below. Use the tree to navigate broad quality families. Keep each specific concern as a defined term and associate it with the relevant families for the question's scenario. Distinguish specialization from a measure, a contributing mechanism, or an overlapping concern.

| Concern                       | Scenario determines the relevant family                                                                                                                                                                                                                                                  | Application to the current corpus                                                                                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Freshness                     | Data quality/currentness when the concern is how up to date information is; performance/time behavior when the requirement bounds propagation or processing delay.                                                                                                                       | `ar-064` expresses currentness during concurrent updates. Its refinement measures update latency.                                                                        |
| Data consistency              | Data quality when comparing representations; functional correctness when the requirement concerns valid state or business invariants; reliability when agreement must survive failures.                                                                                                  | `ar-088` compares panel views. Clarify the consistency expectation and allowed propagation delay.                                                                        |
| Backward compatibility        | Interoperability when old clients and new services exchange and use information; co-existence when versions share an environment without detrimental interference; modifiability/evolvability when changes must preserve earlier behavior; adaptability when moving across environments. | `ar-076` concerns preserving earlier map-regeneration behavior through a sensor-related change. Examine modifiability/evolvability and correctness of retained behavior. |
| Computational reproducibility | Scientific or operational correctness when rerunning an analysis; testability when rerunning verifies behavior or reproduces a failure; deployability when rebuilding or recreating environments. Auditability supplies related provenance.                                              | `ar-072` concerns reproducing a published scientific result. Retain the specific concern and its defined rerun/equivalence conditions.                                   |
| Battery endurance             | Energy efficiency/resource utilization when the software must sustain useful work within its energy allowance; availability/reliability when the scenario concerns continuity of service under energy limits.                                                                            | `ar-079` concerns enough stored energy for overnight sampling after an upload. Establish initial charge and workload before choosing a primary family.                   |

Backward compatibility alone does not establish co-existence. The scenario must involve sharing an environment without harmful interference. Likewise, preserving previous behavior may contribute to faultlessness without making all backward-compatibility requirements faultlessness requirements. The ISO product model distinguishes compatibility, reliability, maintainability, and flexibility concerns. [Product quality model overview](https://quality.arc42.org/standards/iso-25010).

Data quality has a separate reference model. Data consistency should name what must agree and under which conditions. Security integrity concerns protection against unauthorized modification; consistency of legitimate updates has a different focus. [ISO data quality model](https://www.iso.org/standard/35736.html).

Computational reproducibility concerns equivalent results under specified data, methods, code, and conditions. Agree whether equivalent maps require matching bytes, mapped values within tolerance, or another criterion. Deterministic execution can help, and provenance can help reconstruct the conditions, but neither alone establishes that an archived computation can be rerun successfully. [Computational reproducibility](https://www.ncbi.nlm.nih.gov/books/NBK547535/).

For each question, record the specific concern, relevant broad family or families, and the scenario-based reason for the mapping. Keep FR/QA classification separate from the choice of QA family. SEI scenario-based practice supports resolving the stimulus, conditions, and desired response before debating the quality name. [Quality Attribute Workshop](https://www.sei.cmu.edu/library/quality-attribute-workshop-collection/).

Bank version `corpus-100-quality-mappings` applies these decisions through taxonomy version 2. The [complete question inventory and vocabulary](QA-MAPPINGS.md) now records all 194 questions, the definitions of the 56 quality terms, and current focused-practice coverage. The current bank uses taxonomy version 4. The existing opening-stage filter determines which tagged questions appear in each subtype pool.

## Software quality coverage

Use ISO/IEC 25010:2023’s nine product-quality families as an initial breadth check. The examples below illustrate selected qualities within each family. Functional suitability needs special care for this activity. A statement that introduces a capability is FR. A statement that measures correctness on defined inputs can be QA. Coverage labels in this guide are provisional. Questions use existing app subtype tags where they fit. [ISO/IEC 25010:2023](https://www.iso.org/standard/78176.html), [product-quality characteristics and subcharacteristics](https://quality.arc42.org/standards/iso-25010).

| Family                 | Approved examples                                                                                  | Next gap                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Functional suitability | `ar-033` functional correctness                                                                    | Add human review of where correctness becomes a business rule or a capability. |
| Performance efficiency | `ar-003` latency, `ar-023` resource use, `ar-052` responsiveness                                   | Add throughput or capacity under a stated workload.                            |
| Compatibility          | `ar-034` interoperability, paired with format mandate `ar-013`                                     | Add coexistence on shared infrastructure.                                      |
| Interaction capability | `ar-019` novice task completion, `ar-039` understanding an explanation                             | Add inclusive use with assistive technology and recovery from user error.      |
| Reliability            | `ar-031` recovery, `ar-042` recovery from model outage, `ar-007` availability                      | Add fault tolerance that preserves service during failure.                     |
| Security               | `ar-011` account balance confidentiality, `ar-040` callback-only numbers, `ar-044` confidentiality | Add integrity and auditability outside AI.                                     |
| Maintainability        | `ar-015` modifiability, `ar-035` testability                                                       | Add a matched change scenario in a new domain.                                 |
| Flexibility            | `ar-036` portability across environments                                                           | Add scalability or replaceability with a stated condition.                     |
| Safety                 | `ar-027` stopping after a hazard, `ar-043` safety rule with a defensible QA reading                | Add a hazard-warning or degraded-mode scenario.                                |

## AI quality coverage

Use the NIST AI Risk Management Framework as a breadth check for AI scenarios. Some qualities extend familiar software concerns. Others need their own outcome, audience, or evaluation population. AI scenarios should also exercise functions and constraints, as in the first stage of `ar-039` and the platform and budget contrasts in `ar-046` and `ar-047`. [NIST AI RMF trustworthiness characteristics](https://airc.nist.gov/airmf-resources/airmf/3-sec-characteristics/).

| Trustworthiness concern         | Examples                                                                                            | Review focus                                                                                                              |
| ------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Valid and reliable              | `ar-037` routing accuracy (approved), `ar-045` robustness to late inputs, `ar-048` grounded answers | Define the intended use and reference judgments. Add calibration, drift over time, or selective answering in later items. |
| Safe                            | `ar-043` route exclusion under a simulated closure                                                  | Name the harm and operating condition.                                                                                    |
| Secure and resilient            | `ar-044` confidentiality, `ar-042` recovery after a model outage (approved)                         | Identify the protected information or minimum service to restore.                                                         |
| Accountable and transparent     | `ar-041` reconstruction of a recommendation and any override (approved)                             | Treat traceability as evidence that supports accountability. Review who bears responsibility in a separate scenario.      |
| Explainable and interpretable   | `ar-039` understanding the displayed reason                                                         | Identify the audience. Add an example where a plausible explanation fails to reflect the model’s actual basis.            |
| Privacy-enhanced                | `ar-040` limits on reusing employee contact details (approved)                                      | Name the data, its original purpose, and the downstream use at issue.                                                     |
| Fair, with harmful bias managed | `ar-038` disparity in routing errors (approved)                                                     | Identify the specific harm, affected groups, and metric. A single disparity metric covers one aspect of fairness.         |

Use AI-specific scenarios for model drift, grounding, calibration, abstention, and human oversight. Also revisit the textbook qualities around model and data dependencies, such as safe rollback of a model release, reproducibility of an evaluation, or inference energy per completed task. Track cross-cutting concerns such as operability and broader environmental impact where they produce a distinct, testable outcome.

## What makes a good question

- **Consistent FR/QA interpretation.** Classify the meaning expressed by the requirement. FR specifies a capability, behavior, or domain rule the system must provide or enforce. QA specifies a desired quality of the system, its outputs, or its development or operation. A QA can use ordinary stakeholder language without numbers. Implementation status supplies context, and both new and existing systems can receive either type of requirement. Credit both readings when the wording reasonably supports them, and explain each assumption. This interpretation rule is agreed with the owner.
- **One learning objective per stage.** A reviewer should be able to point to the clause that determines the classification and identify the closest competing interpretation. When a different reading is reasonable, clarify the prompt or use a contextual stage with an explicit defensible answer and assumption.
- **Realistic and self-contained.** Give learners the domain facts needed to reason about the requirement. Use synthetic examples and plausible values, and define unfamiliar terms through the scenario. Avoid giving away an answer through labels, repeated templates, or phrases that appear only in one category.
- **A mix of stakeholder language and refined scenarios.** Draw prompts from the kinds of statements stakeholders write in briefs, emails, policies, or acceptance notes. A QA prompt can express the desired outcome in everyday language without a number. Include quantified and qualitative wording across the four categories so learners have to read what the statement asks for.
- **Refinement where the quality may drive the architecture.** Explain what the current wording establishes and what still needs agreement. For a refined scenario, identify who or what experiences the outcome, the stimulus or workload, the relevant conditions, the expected response, and a measure. For AI, consider the evaluation population and how reviewers will establish the reference outcome. Mark any example threshold as a proposal or leave it open for stakeholder agreement.
- **Answer-specific feedback.** Give each of TC, BC, FR, and QA a rationale tied to the wording. Tag a misconception only when the option reflects that reasoning error. Make the takeaway transferable. For a significant driver, optionally explain what design decision it would affect.
- **Human review before approval.** Ask a reviewer to classify from the statement before reading the key, then compare their reasoning with the expected and defensible answers. Check the feedback, difficulty, fairness, internal links, and near duplicates before approval. Check whether a protection outcome could be read as a rule to enforce. For example, `ar-011` focuses on confidentiality between signed-in customers.

## What makes a good corpus

- **Breadth with useful contrasts.** As a provisional starting target, aim for two questions in different domains for each priority quality and a matched contrast with a plausible FR, TC, or BC where it teaches a distinction. A quality with one draft has an example. It still needs review and independent evidence of transfer.
- **Difficulty and category balance.** Use recognition for clear cases, discrimination for close contrasts, interpretation for plausible surface cues, and contextual reasoning for evidence that changes or clarifies the answer. Track approved and draft coverage separately. Balance the overall approved pool even when a draft batch concentrates on one category.
- **Enough independent evidence.** Reserve independent examples for later practice and distinguish them from matched pairs that teach together. Vary domains, stakeholders, wording, and operational conditions. Keep near duplicates only where the changed detail drives a purposeful contrast.
- **A reviewable coverage record.** Track classification, quality, domain, difficulty, misconception, contrast, and approval state by stable ID. A single question can inform overlapping coverage rows. Keep one primary teaching objective and count the item once in bank totals. Human approval and observed learner performance are separate evidence.

A decision for discussion is how finely to split the app’s quality filters. The corpus can already distinguish, for example, AI explainability and privacy in feedback and coverage review. Adding these as focused-practice filters would require agreeing on subtype names and how they relate to existing qualities.
