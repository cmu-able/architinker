# Quality mappings for the 194-question corpus

Bank version `corpus-194-reviewed` uses taxonomy version 4. All 194 approved questions were reviewed. The 94 questions with an accepted or defensible QA reading have tags, and the other 100 have an empty quality-tag list. A technology mandate motivated by security or a feature supporting auditability remains classified and tagged according to what its requirement expresses.

## Mapping rules

A question can carry a specific concern and multiple relevant quality families. Tags are explicit selections for the scenario. They do not imply a universal parent–child relationship, and their array order has no grading significance. For example, robustness uses accuracy as a measure under degraded inputs, while fairness may compare an error rate across groups. Those examples keep the specific concerns distinct.

The hierarchy in the corpus guide supports navigation and discussion. The executable taxonomy is a flat vocabulary of defined tags. Each question explicitly carries the terms applicable to its QA readings, so filters use the authored memberships without inferring ancestors.

Freshness is tagged as data quality in the current-listing question. Its latency-focused alternative in `ar-063` also carries performance. Data consistency compares the two room-booking panels. Map reproducibility has its own tag because rerunning a published computation is the scenario's goal. It carries neither testability nor auditability. The gateway and vendor-feed changes carry integrability and modifiability. Preserving old map behavior after a sensor change carries backward compatibility, modifiability, and functional correctness. Battery endurance carries energy/resource efficiency and performance because the upload must leave energy for a specified further workload.

Questions `ar-039`, `ar-050`, `ar-051`, and `ar-148` have a QA reading only in a later stage. Questions `ar-043`, `ar-061`, and `ar-063` have QA as a defensible opening alternative. They receive authoring tags, but the existing focused-practice selector requires accepted QA on the opening stage. A mixed or concept-focused session can still present those items. Extending stage-aware or alternative-aware subtype selection requires a separate change to that filter contract.

## Question inventory

“QA readings” names the relevant stage and whether QA is accepted or defensible. A dash means the requirement has no credited QA reading. The mappings preserve all four-way answer classifications and stage order.

| Question | QA readings                                    | Scenario tags                                                                   |
| -------- | ---------------------------------------------- | ------------------------------------------------------------------------------- |
| `ar-001` | —                                              | —                                                                               |
| `ar-002` | —                                              | —                                                                               |
| `ar-003` | initial (accepted)                             | `response-time`, `performance`                                                  |
| `ar-004` | —                                              | —                                                                               |
| `ar-005` | —                                              | —                                                                               |
| `ar-006` | —                                              | —                                                                               |
| `ar-007` | initial (accepted)                             | `availability`, `reliability`                                                   |
| `ar-008` | —                                              | —                                                                               |
| `ar-009` | —                                              | —                                                                               |
| `ar-010` | —                                              | —                                                                               |
| `ar-011` | initial (accepted)                             | `confidentiality`, `security`                                                   |
| `ar-012` | —                                              | —                                                                               |
| `ar-013` | —                                              | —                                                                               |
| `ar-014` | —                                              | —                                                                               |
| `ar-015` | initial (accepted)                             | `integrability`, `modifiability`                                                |
| `ar-016` | —                                              | —                                                                               |
| `ar-017` | —                                              | —                                                                               |
| `ar-018` | —                                              | —                                                                               |
| `ar-019` | initial (accepted)                             | `usability`                                                                     |
| `ar-020` | —                                              | —                                                                               |
| `ar-021` | —                                              | —                                                                               |
| `ar-022` | —                                              | —                                                                               |
| `ar-023` | initial (accepted)                             | `resource-efficiency`, `performance`                                            |
| `ar-024` | —                                              | —                                                                               |
| `ar-025` | —                                              | —                                                                               |
| `ar-026` | —                                              | —                                                                               |
| `ar-027` | initial (accepted)                             | `safety`, `response-time`, `performance`                                        |
| `ar-028` | —                                              | —                                                                               |
| `ar-029` | —                                              | —                                                                               |
| `ar-030` | —                                              | —                                                                               |
| `ar-031` | initial (accepted)                             | `recoverability`, `reliability`                                                 |
| `ar-032` | —                                              | —                                                                               |
| `ar-033` | initial (accepted)                             | `functional-correctness`, `output-quality`                                      |
| `ar-034` | initial (accepted)                             | `interoperability`                                                              |
| `ar-035` | initial (accepted)                             | `testability`                                                                   |
| `ar-036` | initial (accepted)                             | `portability`                                                                   |
| `ar-037` | initial (accepted)                             | `accuracy`, `output-quality`                                                    |
| `ar-038` | initial (accepted)                             | `fairness`, `error-rate-parity`                                                 |
| `ar-039` | understand-reason (accepted)                   | `interpretability`, `usability`                                                 |
| `ar-040` | initial (accepted)                             | `privacy`, `purpose-limitation`, `confidentiality`, `security`                  |
| `ar-041` | initial (accepted)                             | `auditability`, `decision-traceability`                                         |
| `ar-042` | initial (accepted)                             | `recoverability`, `reliability`, `resilience`                                   |
| `ar-043` | initial (defensible)                           | `safety`                                                                        |
| `ar-044` | initial (accepted)                             | `confidentiality`, `security`                                                   |
| `ar-045` | initial (accepted)                             | `robustness`, `accuracy`                                                        |
| `ar-046` | —                                              | —                                                                               |
| `ar-047` | —                                              | —                                                                               |
| `ar-048` | initial (accepted)                             | `grounding`, `output-quality`                                                   |
| `ar-049` | initial (accepted); routine-rollout (accepted) | `deployability`                                                                 |
| `ar-050` | energy-per-survey (accepted)                   | `energy-efficiency`, `resource-efficiency`, `performance`                       |
| `ar-051` | onboard-gateway (accepted)                     | `integrability`, `modifiability`                                                |
| `ar-052` | initial (accepted)                             | `response-time`, `performance`                                                  |
| `ar-053` | initial (accepted)                             | `grounding`, `output-quality`                                                   |
| `ar-054` | —                                              | —                                                                               |
| `ar-055` | —                                              | —                                                                               |
| `ar-056` | initial (accepted)                             | `recoverability`, `reliability`                                                 |
| `ar-057` | —                                              | —                                                                               |
| `ar-058` | initial (accepted)                             | `deployability`, `availability`                                                 |
| `ar-059` | initial (accepted)                             | `confidence-calibration`, `output-quality`                                      |
| `ar-060` | —                                              | —                                                                               |
| `ar-061` | initial (defensible)                           | `interpretability`                                                              |
| `ar-062` | initial (accepted)                             | `human-oversight`, `usability`                                                  |
| `ar-063` | initial (defensible)                           | `freshness`, `data-quality`, `performance`                                      |
| `ar-064` | initial (accepted)                             | `freshness`, `data-quality`                                                     |
| `ar-065` | —                                              | —                                                                               |
| `ar-066` | —                                              | —                                                                               |
| `ar-067` | initial (accepted)                             | `auditability`, `decision-traceability`                                         |
| `ar-068` | initial (accepted)                             | `grounding`, `output-quality`                                                   |
| `ar-069` | —                                              | —                                                                               |
| `ar-070` | initial (accepted)                             | `privacy`, `purpose-limitation`, `confidentiality`, `security`                  |
| `ar-071` | —                                              | —                                                                               |
| `ar-072` | initial (accepted)                             | `reproducibility`                                                               |
| `ar-073` | initial (accepted)                             | `auditability`, `provenance`                                                    |
| `ar-074` | —                                              | —                                                                               |
| `ar-075` | —                                              | —                                                                               |
| `ar-076` | initial (accepted)                             | `backward-compatibility`, `modifiability`, `functional-correctness`             |
| `ar-077` | initial (accepted)                             | `robustness`, `accuracy`                                                        |
| `ar-078` | initial (accepted)                             | `grounding`, `output-quality`                                                   |
| `ar-079` | initial (accepted)                             | `battery-endurance`, `energy-efficiency`, `resource-efficiency`, `performance`  |
| `ar-080` | —                                              | —                                                                               |
| `ar-081` | initial (accepted)                             | `response-time`, `performance`                                                  |
| `ar-082` | —                                              | —                                                                               |
| `ar-083` | —                                              | —                                                                               |
| `ar-084` | —                                              | —                                                                               |
| `ar-085` | initial (accepted)                             | `accessibility`, `usability`                                                    |
| `ar-086` | initial (accepted)                             | `fault-tolerance`, `reliability`                                                |
| `ar-087` | —                                              | —                                                                               |
| `ar-088` | initial (accepted)                             | `data-consistency`, `data-quality`                                              |
| `ar-089` | —                                              | —                                                                               |
| `ar-090` | initial (accepted)                             | `privacy`, `confidentiality`, `security`                                        |
| `ar-091` | —                                              | —                                                                               |
| `ar-092` | initial (accepted)                             | `accuracy`, `data-quality`                                                      |
| `ar-093` | —                                              | —                                                                               |
| `ar-094` | —                                              | —                                                                               |
| `ar-095` | initial (accepted)                             | `authorization`, `security`                                                     |
| `ar-096` | initial (accepted)                             | `integrability`, `modifiability`                                                |
| `ar-097` | —                                              | —                                                                               |
| `ar-098` | initial (accepted)                             | `observability`                                                                 |
| `ar-099` | initial (accepted)                             | `deployability`                                                                 |
| `ar-100` | —                                              | —                                                                               |
| `ar-101` | initial (accepted)                             | `throughput`, `performance`                                                     |
| `ar-102` | initial (defensible)                           | `integrity`, `security`                                                         |
| `ar-103` | initial (accepted)                             | `rollback`, `deployability`, `availability`                                     |
| `ar-104` | initial (accepted)                             | `integrity`, `security`                                                         |
| `ar-105` | —                                              | —                                                                               |
| `ar-106` | —                                              | —                                                                               |
| `ar-107` | —                                              | —                                                                               |
| `ar-108` | initial (accepted)                             | `model-drift`, `robustness`, `accuracy`                                         |
| `ar-109` | initial (accepted)                             | `availability`, `reliability`                                                   |
| `ar-110` | initial (accepted)                             | `data-consistency`, `functional-correctness`, `reliability`                     |
| `ar-111` | —                                              | —                                                                               |
| `ar-112` | initial (accepted)                             | `replaceability`, `modifiability`, `interoperability`, `backward-compatibility` |
| `ar-113` | —                                              | —                                                                               |
| `ar-114` | —                                              | —                                                                               |
| `ar-115` | initial (accepted)                             | `fault-tolerance`, `reliability`, `safety`                                      |
| `ar-116` | initial (accepted)                             | `usability`, `accessibility`, `safety`                                          |
| `ar-117` | initial (accepted)                             | `scalability`, `performance`                                                    |
| `ar-118` | initial (accepted)                             | `coexistence`, `performance`                                                    |
| `ar-119` | initial (accepted)                             | `analysability`, `observability`                                                |
| `ar-120` | initial (defensible)                           | `usability`, `analysability`                                                    |
| `ar-121` | initial (accepted)                             | `data-minimization`, `privacy`                                                  |
| `ar-122` | —                                              | —                                                                               |
| `ar-123` | initial (accepted)                             | `deletion-effectiveness`, `privacy`                                             |
| `ar-124` | initial (accepted)                             | `explanation-faithfulness`, `explainability`                                    |
| `ar-125` | —                                              | —                                                                               |
| `ar-126` | —                                              | —                                                                               |
| `ar-127` | initial (accepted)                             | `human-oversight`                                                               |
| `ar-128` | —                                              | —                                                                               |
| `ar-129` | —                                              | —                                                                               |
| `ar-130` | initial (accepted)                             | `reproducibility`, `portability`                                                |
| `ar-131` | initial (accepted)                             | `resource-efficiency`, `performance`                                            |
| `ar-132` | initial (accepted)                             | `integrity`, `security`                                                         |
| `ar-133` | —                                              | —                                                                               |
| `ar-134` | —                                              | —                                                                               |
| `ar-135` | —                                              | —                                                                               |
| `ar-136` | initial (accepted)                             | `modifiability`, `interoperability`, `replaceability`                           |
| `ar-137` | initial (accepted)                             | `authenticity`, `security`                                                      |
| `ar-138` | —                                              | —                                                                               |
| `ar-139` | —                                              | —                                                                               |
| `ar-140` | initial (accepted)                             | `functional-correctness`, `data-quality`                                        |
| `ar-141` | initial (accepted)                             | `interpretability`, `usability`                                                 |
| `ar-142` | —                                              | —                                                                               |
| `ar-143` | —                                              | —                                                                               |
| `ar-144` | —                                              | —                                                                               |
| `ar-145` | initial (accepted)                             | `energy-efficiency`, `resource-efficiency`, `performance`                       |
| `ar-146` | —                                              | —                                                                               |
| `ar-147` | —                                              | —                                                                               |
| `ar-148` | reproduce-conversion-failure (accepted)        | `testability`, `analysability`                                                  |
| `ar-149` | initial (accepted)                             | `fairness`, `error-rate-parity`                                                 |
| `ar-150` | —                                              | —                                                                               |
| `ar-151` | —                                              | —                                                                               |
| `ar-152` | —                                              | —                                                                               |
| `ar-153` | —                                              | —                                                                               |
| `ar-154` | —                                              | —                                                                               |
| `ar-155` | —                                              | —                                                                               |
| `ar-156` | —                                              | —                                                                               |
| `ar-157` | —                                              | —                                                                               |
| `ar-158` | —                                              | —                                                                               |
| `ar-159` | —                                              | —                                                                               |
| `ar-160` | —                                              | —                                                                               |
| `ar-161` | —                                              | —                                                                               |
| `ar-162` | initial (accepted)                             | `usability`                                                                     |
| `ar-163` | initial (accepted)                             | `robustness`, `accuracy`                                                        |
| `ar-164` | —                                              | —                                                                               |
| `ar-165` | —                                              | —                                                                               |
| `ar-166` | —                                              | —                                                                               |
| `ar-167` | —                                              | —                                                                               |
| `ar-168` | —                                              | —                                                                               |
| `ar-169` | —                                              | —                                                                               |
| `ar-170` | —                                              | —                                                                               |
| `ar-171` | —                                              | —                                                                               |
| `ar-172` | initial (accepted)                             | `authorization`, `security`                                                     |
| `ar-173` | initial (accepted)                             | `response-time`, `performance`                                                  |
| `ar-174` | initial (accepted)                             | `performance`, `response-time`                                                  |
| `ar-175` | initial (accepted)                             | `confidentiality`, `security`                                                   |
| `ar-176` | initial (accepted)                             | `interoperability`                                                              |
| `ar-177` | initial (accepted)                             | `response-time`, `performance`                                                  |
| `ar-178` | initial (accepted)                             | `robustness`, `accuracy`                                                        |
| `ar-179` | initial (accepted)                             | `robustness`, `accuracy`                                                        |
| `ar-180` | —                                              | —                                                                               |
| `ar-181` | —                                              | —                                                                               |
| `ar-182` | —                                              | —                                                                               |
| `ar-183` | initial (accepted)                             | `availability`, `recoverability`, `reliability`                                 |
| `ar-184` | —                                              | —                                                                               |
| `ar-185` | —                                              | —                                                                               |
| `ar-186` | —                                              | —                                                                               |
| `ar-187` | —                                              | —                                                                               |
| `ar-188` | —                                              | —                                                                               |
| `ar-189` | initial (accepted)                             | `interpretability`, `usability`                                                 |
| `ar-190` | initial (accepted)                             | `data-consistency`, `data-quality`, `functional-correctness`                    |
| `ar-191` | —                                              | —                                                                               |
| `ar-192` | —                                              | —                                                                               |
| `ar-193` | —                                              | —                                                                               |
| `ar-194` | —                                              | —                                                                               |

## Vocabulary and focused-practice coverage

The counts below are questions selectable by each tag under the current opening-stage rule. A zero count can mean the tag appears only in later or defensible QA readings. Questions can occur in multiple pools.

| Tag                        | Definition                                                                                                          | Selectable questions |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------: |
| `performance`              | Timing, throughput, or resource use for a specified operation or workload.                                          |                   14 |
| `availability`             | Readiness to provide the required service when needed.                                                              |                    5 |
| `reliability`              | Continued required behavior over time and under specified operating or failure conditions.                          |                    9 |
| `security`                 | Protection against unauthorized access, modification, or disruption.                                                |                   11 |
| `confidentiality`          | Information remains accessible only to its intended authorized audience.                                            |                    6 |
| `authorization`            | Access to actions or resources follows the currently applicable permissions.                                        |                    2 |
| `usability`                | Effectiveness and ease of use for intended users.                                                                   |                    7 |
| `accessibility`            | Intended users, including people using assistive technology, can use the system to achieve their goals.             |                    2 |
| `modifiability`            | Effort, scope, or risk involved in making a system change.                                                          |                    5 |
| `interoperability`         | Connected systems can exchange and correctly use each other’s information.                                          |                    4 |
| `integrability`            | Effort and impact of incorporating a component and verifying the assembled system.                                  |                    2 |
| `testability`              | Ease of controlling and observing behavior to verify it.                                                            |                    1 |
| `response-time`            | Elapsed time from a defined stimulus until the corresponding system response.                                       |                    7 |
| `resource-efficiency`      | Resources consumed in delivering a specified amount of useful work.                                                 |                    4 |
| `energy-efficiency`        | Energy consumed in delivering a specified amount of useful work.                                                    |                    2 |
| `battery-endurance`        | Duration or useful workload a device sustains with its available battery charge.                                    |                    1 |
| `recoverability`           | Restoration of required service or work state after an interruption.                                                |                    4 |
| `fault-tolerance`          | Continued required behavior while a fault is present.                                                               |                    2 |
| `resilience`               | Ability to withstand disruption and restore acceptable service.                                                     |                    1 |
| `safety`                   | Avoidance or limitation of harm under specified operating conditions.                                               |                    3 |
| `portability`              | Preservation of required behavior when software moves between execution environments.                               |                    2 |
| `output-quality`           | Fitness of generated or computed outputs against an agreed outcome criterion.                                       |                    7 |
| `functional-correctness`   | Results agree with the specified domain rules or reference results.                                                 |                    5 |
| `accuracy`                 | Results agree with an independent reference or observed condition.                                                  |                    8 |
| `grounding`                | Claims are supported by the source material specified for the task.                                                 |                    4 |
| `confidence-calibration`   | Stated confidence corresponds to observed correctness on the relevant evaluation population.                        |                    1 |
| `robustness`               | Required output quality or behavior stays acceptable as inputs or operating conditions degrade.                     |                    6 |
| `fairness`                 | A defined criterion for equitable outcomes or errors holds for the affected populations.                            |                    2 |
| `error-rate-parity`        | Differences in a specified error rate between defined groups stay within an agreed bound.                           |                    2 |
| `interpretability`         | The intended audience can understand the meaning or basis of a result in its working context.                       |                    2 |
| `human-oversight`          | People can identify consequential system errors and exercise the intended review responsibility.                    |                    2 |
| `auditability`             | Records enable a reviewer to reconstruct actions, decisions, and the information used.                              |                    3 |
| `decision-traceability`    | A reviewer can establish who or what made a decision and the basis available at that time.                          |                    2 |
| `provenance`               | A reviewer can trace the inputs, versions, settings, or transformations behind an artifact.                         |                    1 |
| `privacy`                  | Personal information is handled within agreed purposes, audiences, and use boundaries.                              |                    5 |
| `purpose-limitation`       | Information provided for a stated purpose stays within the agreed uses.                                             |                    2 |
| `deployability`            | Effort, duration, or service impact of releasing a system or content update.                                        |                    4 |
| `data-quality`             | Information has the accuracy, currentness, or agreement needed for its intended use.                                |                    5 |
| `freshness`                | Information reflects relevant source changes within a delay suitable for its intended use.                          |                    1 |
| `data-consistency`         | Representations of the same facts agree under the specified consistency and propagation conditions.                 |                    3 |
| `reproducibility`          | A computation can yield equivalent results again under specified inputs, methods, code, and conditions.             |                    2 |
| `backward-compatibility`   | Required behavior for earlier data, interfaces, clients, or workflows is preserved through a system change.         |                    2 |
| `observability`            | System outputs let operators distinguish and diagnose the operating conditions relevant to their task.              |                    2 |
| `throughput`               | Amount of useful work completed within a specified time under a stated workload.                                    |                    1 |
| `integrity`                | Authorized information or state is protected against unauthorized changes.                                          |                    2 |
| `rollback`                 | An earlier system, model, or content release can be restored with acceptable effort and service impact.             |                    1 |
| `model-drift`              | Model effectiveness stays acceptable as the relevant real-world input and outcome patterns change over time.        |                    1 |
| `replaceability`           | A component can be replaced while preserving required behavior and limiting impact on its consumers.                |                    2 |
| `scalability`              | Required service levels hold as workload or system size grows.                                                      |                    1 |
| `coexistence`              | Workloads or components share an environment without detrimental interference.                                      |                    1 |
| `analysability`            | Available evidence enables people to investigate behavior and determine the cause or impact of a problem.           |                    1 |
| `data-minimization`        | Information retained or processed is limited to what is necessary for its agreed purposes.                          |                    1 |
| `deletion-effectiveness`   | Expired or deleted information remains inaccessible through the system paths and recovery processes in scope.       |                    1 |
| `explanation-faithfulness` | An explanation reflects the factors that actually influenced the decision being explained.                          |                    1 |
| `explainability`           | Information about a system's decision process enables its intended audience to understand how a result was reached. |                    1 |
| `authenticity`             | Evidence establishes that an entity or message originated from its claimed source.                                  |                    1 |

## Version treatment and verification

In the original mapping pass, fifty questions received editorial revision increments for quality tags and explanatory feedback. Their assessed statements, accepted and defensible answers, assumption explanations, misconception annotations, and evidence versions are preserved. Six feedback branches clarify integrability, computational reproducibility, backward compatibility, battery endurance, fault tolerance, and data consistency.

A content-compiler regression first failed because a QA question lacked quality tags. It now checks that every QA reading has tags and that representative mappings match these scenario decisions. Browser checks cover the five previously unresolved concerns through the learner's normal focused-practice entry point.
