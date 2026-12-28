# Driver’s Ed — Activity Implementation Plan

Companion to `ARCHITINKER-PLAN.md`. The suite plan governs repository layout and shared boundaries; this plan governs the first activity and preserves the sixteen agreed decisions. Driver’s Ed teaches classification of candidate architectural drivers and requirements; classification alone does not establish architectural significance.

## 1. Purpose and scope
Build the first mobile-first formative learning activity in ArchiTinker for graduate software architecture students to practice classifying architectural requirements. It is not a graded assessment. Optimize for conceptual discrimination, transfer to unfamiliar examples, and explanatory feedback rather than speed or competition. The application must work offline and without student accounts. Provide instructors with aggregate, pseudonymous learning analytics across cohorts.

## 2. Decisions established with the product owner

| Decision | Selected approach |
|---|---|
| Learning structure | Hybrid guided, focused and adaptive practice; no mandatory gates |
| Feedback | Layered, answer-specific explanations; explicit advance |
| Ambiguity | Contextual classification, defensible alternatives, progressive disclosure |
| Adaptation | Deterministic misconception-based selection and spaced repetition |
| Sessions | 5, 10, 20 questions or continuous; extend, stop and resume |
| Gamification | Mastery and personal milestones only |
| Mastery | Evidence-based, across distinct questions and spaced review |
| Authoring | YAML source with validation and review tooling |
| Analytics | Automatic aggregate reporting, subject to opt-out and privacy approval |
| Identity | Random persistent pseudonymous installation identifiers |
| Backend | Deployment-independent FastAPI/PostgreSQL containers |
| Cohorts | Multiple cohorts, shared bank, independent practice |
| Instructor administration | Reporting and cohort management |
| Content evolution | Semantic question versioning |
| Interaction | Immediate commitment on swipe, button or keyboard |
| Delivery | Incremental vertical slices with human review checkpoints |

## 3. Pedagogical model

### Classification taxonomy
- **TC — Technical constraint:** restricts the technical solution space, e.g. mandated platform, protocol or implementation technology.
- **BC — Business constraint:** restricts the solution or development through economic, organizational, delivery or external business conditions.
- **FR — Functional requirement:** specifies a capability, behavior or domain rule the system must provide or enforce.
- **QA — Quality attribute:** specifies a required quality of the system or its development, operation or evolution.

Classify what the statement expresses, not merely its motivation, stakeholder or vocabulary. A mandated encryption mechanism is a technical constraint even if motivated by security. A domain business rule enforced by the system can be functional. A delivery deadline differs from a response-time target. A vague QA remains a QA even if poorly specified. Regulatory statements may express different categories depending on their actual content. Do not force a unique classification where context is insufficient.

Interpret FR and QA from the requirement's meaning. FR specifies a capability, behavior, or domain rule the system must provide or enforce. QA specifies a desired quality of the system, its outputs, or its development or operation, including qualities expressed in ordinary stakeholder language. Implementation status can supply context. Both new and existing systems can receive either kind of requirement. When the wording reasonably supports both readings, credit both and explain the assumption behind each.

### Learning concepts
Maintain a versioned taxonomy covering function versus quality; technology versus quality; business rules versus business constraints; business versus technical constraints; tactics versus requirements; delivery versus response time; budget versus resource efficiency; classification versus specification quality; and context and intent. Include QA subtypes such as performance, availability, security, usability, modifiability, interoperability and testability. These are proposed seed concepts, not an exhaustive taxonomy. Each concept has a stable ID, definition, associated misconceptions and contrasting examples. Misconceptions describe specific reasoning errors, not just wrong labels.

The [quality mapping inventory](../../content/drivers-ed/QA-MAPPINGS.md) records specific concerns and relevant quality families for each scenario. A concern can map to several families depending on what the requirement asks for. The executable subtype tags describe those mappings without requiring a unique parent for every term.

### Question design
Use diverse domains and four difficulty levels: recognition, discrimination, interpretation and contextual reasoning. Balance categories, concepts, domains and difficulty; avoid superficial lexical cues and repetitive templates. Include matched contrasts that vary a meaningful condition while holding other details stable. Aim eventually for approximately 400 approved questions (80 recognition, 120 discrimination, 120 interpretation, 80 contextual); this is a content planning target, not a release gate. Compound decomposition is deferred.

Aim for about half the corpus to require a meaningful judgment about context, competing characterizations, or a defensible alternative. Use the dedicated quality-attribute chapters in Bass, Clements, and Kazman’s *Software Architecture in Practice* as a baseline. Extend that coverage to quality concerns that arise when AI is central to a system. Practice the same distinctions across different software domains and operating environments. The [corpus guide](../../content/drivers-ed/CORPUS.md) records coverage and working review targets.

Mix requirements expressed in natural stakeholder language with refined scenarios. A learner should be able to recognize a quality concern before a measure or threshold has been agreed. When a concern may drive the architecture, use feedback to show what an architect would clarify with stakeholders and how they might turn it into a testable scenario.

## 4. Student experience

### Navigation and modes
Home shows recommended next activity, mastery overview and resume option. Guided practice introduces conceptual distinctions in a versioned progression. Focused practice filters by classification, QA subtype or concept; adaptive practice selects questions across the bank. Students may switch modes without unlocking prerequisites. Independent practice requires no cohort. Session lengths: quick 5, standard 10, extended 20, continuous. Allow early stop, extension and resume. Count a multi-stage question as one session item (proposed default).

### Interaction state machine
`ready -> dragging -> committed -> feedback -> next stage or next question -> session summary`.

M1 shuffles the practice bank once when a run starts and presents each question once in that order.

Use the same directions for swipes, button placement, and arrow keys: up = BC; down = TC; left = FR; right = QA. Provide persistent directional labels. Rotate the left and right button labels by 90 degrees. Preview prospective classification while dragging; cancel subthreshold or ambiguous gestures. Use a configurable distance/direction threshold; determine values through usability testing. Prevent duplicate submissions and accidental page scrolling while interacting with the card, without disabling scrolling elsewhere. Commit immediately; do not require confirmation or confidence assessment. Disable answer controls once committed and replace the question card with the feedback card. Feedback never auto-dismisses. Preserve keyboard focus and announce feedback to assistive technology. Respect reduced motion, support zoom, adequate contrast and touch targets; do not rely on color alone. Target WCAG 2.2 AA.

### Feedback
Always show outcome, accepted classification(s), rationale specific to the selected answer and a generalizable takeaway. Expandable sections may include architectural implications, contrasting examples, alternative interpretations and improved specification. Distinguish correct, defensible and incorrect responses. Do not penalize defensible alternatives. Contextual questions reveal additional context after the first response and request reclassification; record stages independently. Do not leak future context before its reveal. Explain why a changed classification may be warranted.

### Progress
Show concept-level mastery, personal milestones, improvements and recommended practice. No points, streaks, leaderboards, timed challenges or competition. Session summaries emphasize concepts, misconceptions and next steps. On completion or early stop, show progress for Business constraints, Technical constraints, Functional requirements, and Quality attributes: correct/justifiable/incorrect opening responses for this session and overall first-response success on distinct compatible examples, with evidence counts and an explicit unpracticed state. Group by accepted opening labels as in focused practice; disclose overlapping categories and keep these descriptive rates separate from concept mastery. Save after every committed answer; resume at the appropriate feedback or question stage after reload. Local history persists across cohort changes. No cross-device synchronization in initial scope.

## 5. Question bank and authoring contract
YAML is authoritative; compile approved content into deterministic, validated JSON bundles. Use JSON Schema and runtime TypeScript validation (Zod or equivalent); avoid independently maintained incompatible schemas. Proposed illustrative YAML:

```yaml
id: tc-storage-001
revision: 1
evidence_version: 1
status: draft
change_kind: initial
difficulty: recognition
domain: commerce
concepts: [technology-vs-quality]
qa_subtypes: []
stages:
  - id: initial
    statement: The system must use PostgreSQL for persistent storage.
    accepted: [TC]
    defensible: []
    feedback:
      TC:
        rationale: The statement mandates a specific storage technology.
        misconceptions: []
      BC:
        rationale: The statement restricts implementation technology, not business conditions.
        misconceptions: [constraint-origin-confusion]
      FR:
        rationale: It prescribes how storage is implemented, not a consumer capability.
        misconceptions: [implementation-as-function]
      QA:
        rationale: It mandates technology rather than specifying a quality target.
        misconceptions: [technology-as-quality]
    takeaway: Classify a mandated technology as a technical constraint.
    architectural_significance: The mandate narrows storage architecture alternatives.
    related_questions: []
```

For contextual questions add ordered stages with stable stage IDs, additional context, accepted and defensible labels, assumption explanations and feedback for all four choices. Allow optional contrasting examples and specification improvements. Require nonempty accepted labels, disjoint accepted/defensible sets, complete feedback, valid taxonomy references, stable IDs and unique stage IDs. Retain explicit review metadata. Validate cross-references and detect broken links. Only approved questions enter student bundles. Draft/reviewed/approved/retired are lifecycle states; human approval is mandatory. AI can assist authoring offline during development, never generate runtime questions.

### Versioning
Stable `id`; increment `revision` on every published modification; increment `evidence_version` for substantive changes affecting assessed meaning, classification or misconception. Editorial revisions preserve evidence. Authors declare change kind; tooling flags semantic changes for human review. Retired questions are excluded from selection, but preserve history and archived revision metadata. Store immutable released manifests with content hashes, bank version, taxonomy version and algorithm version. Recompute mastery when evidence becomes invalid; never rewrite historical responses. Use atomic bundle updates; do not change a question mid-session item. Preserve enough revision metadata to interpret historical analytics.

### Authoring tools
CLI commands (names proposed): `validate`, `build-bank`, `coverage`, `duplicates`, `check-revisions`, `preview`. Provide local browser previews of all feedback branches and contextual stages. Report category/difficulty/domain distributions, concept and misconception coverage, QA subtype coverage, missing contrasts, missing feedback, and review status. Detect exact duplicates and flag near-duplicates using deterministic text similarity; do not automatically delete or approve. Human review checks pedagogical validity, ambiguity, fairness and explanation quality. Include authoring guide and examples. CI rejects invalid bundles and inconsistent revision declarations.

## 6. Adaptive learning and mastery
Implement a pure, deterministic TypeScript learning engine independent of UI, persistence and network. Inject clock and seeded tie-breaker for reproducibility. Track distinct question/evidence-version exposure, first attempts, subsequent contextual responses, misconceptions, review due dates and concept evidence. Correct and defensible responses count as successful classification; do not count repeated immediate answers as independent transfer evidence. Preserve stage-level results but avoid inflating mastery by counting stages as distinct questions.

Mastery states: unexplored (insufficient evidence), developing (inconsistent performance or recurring misconceptions), proficient (consistent success on distinct unseen examples), established (success across contexts and sustained spaced review). Levels can decrease as evidence changes. Show understandable reasons for each state. Keep thresholds in versioned configuration and test independently.

Proposed starting policy for review with instructor: proficient requires at least four distinct first-attempt examples and at least 80% success over the latest five eligible distinct examples; established additionally requires at least two successful due reviews on different questions, at least two domains, and seven days between initial evidence and latest qualifying review. Unexplored means fewer than two distinct examples; otherwise developing if proficiency criteria fail. These numbers are provisional, not validated pedagogical findings. Avoid promoting on immediate repeats; use recent eligible evidence and allow regression. Define exact treatment of multi-concept and multi-stage items in an ADR and tests before M4 approval.

Selection priorities: overdue reviews, contrasting examples targeting recent misconceptions, unseen transfer examples, underexplored concepts, periodic maintenance of proficient concepts. Apply mode filters, exclude retired/unapproved content, avoid immediate repetition when alternatives exist, and provide deterministic fallback when the pool is small. Proposed initial review intervals: 1, 3, 7, 14, 30 days; incorrect answers reset or shorten interval, and successful due reviews advance it. Make policy configurable; distinguish within-session corrective practice from spaced retention. Explain why a question was recommended. No probabilistic model or runtime AI.

## 7. Architecture and deployment

```mermaid
flowchart LR
  Y[YAML question bank] --> V[Validation and compiler]
  V --> P[Static student PWA]
  P --> L[(IndexedDB)]
  P -->|Queued analytics HTTPS| A[FastAPI]
  A --> D[(PostgreSQL)]
  I[Protected instructor dashboard] -->|Authenticated aggregate API| A
```

Student PWA: React, TypeScript, Vite; service worker via vite-plugin-pwa/Workbox; Dexie/IndexedDB; gesture library or native pointer events behind a small interface. Instructor dashboard: React/TypeScript. Backend: FastAPI, PostgreSQL, Alembic, Docker. Local orchestration: Docker Compose; VS Code devcontainer; GitHub Actions. Student static deployment can use GitHub Pages; backend and protected dashboard hosting remain undecided. No proprietary cloud dependencies. Use environment configuration, HTTPS in production, documented CORS allowlist, health/readiness endpoints, migrations, backup/restore and secret management. Never place secrets in client bundles. Keep student and instructor applications independently deployable. Canvas distribution is by ordinary link, preferably opened in external browser; no LTI or Canvas authentication initially.

Repository layout is governed by the suite plan. Place activity-specific UI, evaluation, selection and tests in `activities/drivers-ed/`; YAML and taxonomy in `content/drivers-ed/`; learning configuration alongside activity content. The learner shell is `apps/learner/`, instructor dashboard `apps/instructor/`, and backend `services/backend/`. Shared contracts belong in `packages/contracts/` only when needed. Keep classifier-specific learning logic within the activity until reuse is demonstrated.

Prefer simple modules and explicit interfaces: QuestionRepository, LearningEngine, ProgressStore, AnalyticsOutbox, AnalyticsTransport. UI depends on application services, not database or HTTP details. Do not introduce microservices, queues external to the database, or generic learning-platform abstractions without demonstrated need.

## 8. Persistence, offline behavior and updates
IndexedDB stores installation settings, cohort, sessions, attempts, mastery evidence, review schedules, bank metadata and analytics outbox. Version database schema and test migrations. Commit attempt, progress and permitted outbox event atomically. Cache app shell and approved bank for offline use after first successful load. Never require backend for classification, feedback, mastery or session resume. Handle storage failures explicitly; do not silently claim progress saved. Explain browser storage eviction and device-local progress limitations. Provide local progress reset; export/import is a proposed later enhancement. Service worker updates must not interrupt an active item; activate compatible bundles at safe boundaries. Test stale cache, offline reload, upgrade and failed network. Background sync is optional; flush on launch, foreground reconnection and subsequent activity, because mobile browsers may suspend background work.

## 9. Analytics and privacy
Generate a random UUID installation identifier locally. No student registration, names, email, student IDs, device fingerprints or third-party tracking. Data is pseudonymous, not anonymous. A device installation is not a verified person; clearing storage or switching devices can create new identifiers. Do not use analytics for grading. Keep individual learning history local; server receives only necessary structured events. Instructor UI and exports expose aggregate results only.

Proposed event contract:

```json
{
  "event_id": "uuid",
  "schema_version": 1,
  "installation_id": "uuid",
  "cohort_id": "opaque-cohort-id-or-null",
  "session_id": "uuid",
  "event_type": "classification_committed",
  "occurred_at": "ISO-8601 UTC",
  "bank_version": "release-id",
  "algorithm_version": "version",
  "question_id": "tc-storage-001",
  "revision": 1,
  "evidence_version": 1,
  "stage_id": "initial",
  "selected": "TC",
  "attempt_kind": "first_exposure"
}
```

Use a versioned discriminated union for event types (classification, contextual stage, review and minimal session lifecycle as needed). Derive correctness and misconception from immutable question metadata server-side; validate against release manifest. Do not collect free text or detailed interaction traces. Minimize timestamps and metadata to analytical needs. Attribute cohort at event creation, not upload. Batch events, use idempotent event IDs and transactional insertion, bounded retries/backoff and bounded local queue. Acknowledge accepted, duplicate and permanently rejected events; quarantine/drop invalid events without blocking learning. Rate-limit public ingestion, cap payload size and validate cohort/release IDs. Treat client events as untrusted; analytics are approximate, not authoritative assessment records.

Privacy disclosure and opt-out must be available before transmission and in settings. Opt-out stops collection and clears unsent analytics; it must not erase learning progress. Previously transmitted data handling and deletion process require policy approval. Do not retain IP addresses in analytics; configure application, proxy and hosting logs to minimize IP retention and avoid identifiers in URLs/logs. Protect raw event storage with least privilege; no raw-event export or individual trajectory dashboard. Apply minimum distinct-installation thresholds to every aggregate and export, including filtered comparisons; consider differencing and small-cell disclosure. Proposed threshold: 10 installations, subject to institutional review. Retention duration, consent basis, independent-practice reporting, deletion process, backups and approved hosting are unresolved policy decisions. Default development to synthetic data and production transmission disabled until approved. If affirmative consent is required, implement it before enabling collection. Do not assume FERPA exemption or institutional approval.

## 10. Cohorts and instructor dashboard
One shared bank and deployment. Cohort has opaque ID, display name, course/term/section metadata, active/archive state and retention policy. Cohort-specific URL uses `?cohort=<id>`; links are distribution mechanisms, not authentication. Allow independent practice, clear active-cohort indication and explicit switching. Preserve personal mastery across cohorts. Unknown/archived cohort handling must not block practice; explain invalid links and allow independent practice. Queued events retain original cohort attribution.

Instructor authentication required; no student authentication. Use a standard OIDC-compatible identity boundary or secure local development authentication; production identity provider is undecided. Enforce server-side authorization and cohort access; proposed roles: administrator and cohort instructor. Never rely on UI filtering for access control. Provide cohort creation, archive, link copying, retention management, analytics filters and aggregate CSV export. No dashboard authoring or learning-parameter editing.

Metrics: classification confusion matrix (separate ambiguous/defensible items or define denominators explicitly), misconception frequencies, question accuracy/difficulty, unseen first-attempt performance, contextual reclassification, spaced retention, coverage/usage and longitudinal improvement. Distinguish attempts from distinct installations, initial from repeat attempts, and feedback exposure from measured learning. Report denominators, missing data, bank/algorithm versions and suppression. Avoid causal claims about feedback effectiveness from observational data. Compare cohorts only with compatible versions or explicit stratification. CSV must match dashboard suppression and filters; prevent spreadsheet formula injection.

Proposed API surface: `POST /v1/events/batch`, `GET /v1/cohorts/{id}/public`, authenticated `GET/POST /v1/admin/cohorts`, `PATCH /v1/admin/cohorts/{id}`, `GET /v1/admin/analytics/{metric}`, `GET /v1/admin/exports/{metric}`. Define OpenAPI contracts, error semantics, pagination where needed, authorization tests and retention jobs. Suggested tables: cohorts, instructor principals/cohort grants, release manifests/question revisions, learning events. Index by cohort, date, question revision and installation as justified by query plans. Do not expose installation IDs in aggregate responses.

## 11. Incremental implementation milestones
Each milestone ends with a working demo, automated tests, documentation, a review of deviations and human approval before the next milestone. Maintain a decision log and update this plan only with explicit approval for material changes.

| Milestone | Deliverable and acceptance criteria |
|---|---|
| M0 — Foundation | Repo, devcontainer, CI, schema/taxonomy, build pipeline, ADRs and synthetic fixtures. Fresh checkout builds and tests using documented commands; invalid bank rejected. |
| M1 — Interaction | Four-way swipe, buttons, keyboard, layered feedback, small balanced approved-by-owner bank. Correct mapping, canceled gestures, no double submission, feedback persists until advance; mobile viewport demo. |
| M2 — Learning modes | Guided/focused/adaptive-mode entry points (adaptive selection placeholder clearly marked until M4), contextual stages and flexible session lengths. Filters work; defensible alternatives accepted; context revealed in order; stop/extend supported. |
| M3 — Persistence/PWA | IndexedDB, atomic attempt saving, resume, offline cache and safe updates. Reload at every state restores correctly; offline practice after initial load; migration and failure tests. |
| M4 — Adaptation | Pure deterministic engine, misconception targeting, spaced review, mastery UI, and per-category session/overall completion progress. Clock-controlled fixtures demonstrate promotion/regression, no repeat inflation, transfer selection and due reviews; owner approves thresholds. |
| M5 — Authoring | Preview, coverage, duplicate detection, revision checks and release manifests. Drafts excluded; editorial edits preserve evidence; substantive edits invalidate only affected evidence; retired history retained. |
| M6 — Analytics | FastAPI/PostgreSQL, migrations, outbox, pseudonymous identity and privacy settings. Synthetic end-to-end events; duplicate/retry/offline/opt-out tests; production transmission disabled pending approval. |
| M7 — Instructor | Authenticated dashboard, cohort lifecycle, aggregate queries and exports. Unauthorized access denied; small cells suppressed; cohort switching attribution correct; fixture metrics match hand-calculated results. |
| M8 — Release readiness | Accessibility audit, real-device testing, integration/security review, deployment and operational runbooks. Demonstrate offline and online workflows, backup/restore, retention and privacy gates; resolve hosting before live analytics. |

Question bank development proceeds in parallel; proposed M1 seed is 32 questions balanced across four categories, reviewed before release. Do not treat generated content as approved. Expand using coverage reports and instructor feedback rather than blocking software delivery on the eventual 400-question target.

## 12. Testing and quality gates
- Unit: classification outcomes, contextual stages, mastery transitions, scheduling, selection, semantic versioning, analytics derivations.
- Contract: YAML/JSON schema, OpenAPI, release manifests, event schema compatibility.
- Component: gesture cancellation/commit, keyboard and screen reader semantics, feedback and focus, responsive layout.
- Integration: IndexedDB migrations, atomic persistence, outbox retries/idempotency, PostgreSQL migrations, authorization, cohort attribution, aggregate suppression and retention.
- End-to-end: Playwright mobile/desktop, offline reload, session resume, update, opt-out, instructor reports. Test actual iOS Safari and Android Chrome; emulation alone is insufficient.
- Security/privacy: injection, XSS from content, CORS, public endpoint abuse, access control, secrets/logs, CSV injection, small-cell disclosure, dependency scanning.
- CI: formatting, lint, type checking, unit/integration tests, bank validation and production build. Suggested tools: Vitest, pytest, Playwright, Ruff, mypy. Pin dependencies and document reproducible commands.

Quality priorities: pedagogical correctness, usability/accessibility, offline reliability, privacy/security, maintainability and reproducibility. Proposed performance targets for validation: feedback rendered locally without network round trip; responsive gestures on representative mobile devices; no data loss on ordinary reload. Establish quantitative budgets from M1 measurements rather than inventing validated targets. Course-scale load is expected to be modest; verify with synthetic tests.

## 13. Instructions to Codex
1. Read this plan and inspect existing repository before making changes. Do not overwrite existing work or assume an existing question bank is available.
2. Complete suite foundation S0 first, then start with M0 only. Reuse S0 infrastructure rather than recreating it. Present a short implementation design, file changes, assumptions and unresolved decisions; implement and test the slice. Stop for owner review at each milestone.
3. Use small, reviewable changes; keep README, ADRs, schema examples and test instructions current. Report commands run, outcomes, known defects and deviations. Never claim tests passed unless executed.
4. Distinguish agreed requirements from proposed defaults. Resolve routine implementation details locally and record them; ask the owner before materially changing pedagogy, data collection, identity, architecture, scope or deployment.
5. Keep all student-facing functionality independent of analytics. Use synthetic data until institutional approval. Do not deploy, collect live student data, create paid services or publish content without authorization.
6. Do not introduce runtime AI, grading, student accounts, competition, generalized multi-institution platform features, dashboard question editing or compound decomposition in the initial release.

## 14. Open decisions and assumptions
- Institutional privacy approval, consent mechanism, retention duration, deletion rights/process, minimum reporting threshold, independent-practice analytics and production log policy.
- Production backend/dashboard hosting and instructor identity provider; static student hosting is proposed, not committed.
- Exact mastery thresholds, selection weights, review intervals, multi-stage evidence policy and gesture thresholds require validation. Proposed defaults above are starting points.
- Exact instructor authorization roles, cohort link behavior for archived cohorts, event schema and metric definitions require implementation review.
- Initial question bank content and review status are not verified; create or import only after inspecting available sources. No approved bank is supplied with this plan.
- Accessibility and real-device performance require empirical testing. No software has yet been implemented or tested by this planning exercise.
