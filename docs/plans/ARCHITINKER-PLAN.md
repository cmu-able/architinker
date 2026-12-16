# ArchiTinker — Repository and suite implementation plan

## 1. Objective and scope

Create a monorepo for a suite of formative software architecture learning activities. The first and only activity authorized for implementation is **Driver’s Ed** (`drivers-ed`), a mobile-first architectural driver classification trainer. Its detailed requirements are in `DRIVERS-ED-PLAN.md`, which preserves the sixteen previously agreed decisions. The suite name and activity name are working names, not trademark-cleared names.

The suite may eventually include scenario construction, tactics, style recognition and construction, tradeoffs, architecture critique, simulation, investigation, evolution, design coaching and ATAM practice. These are roadmap candidates, not implementation requirements. Do not create placeholder packages, routes, games or generic frameworks for them.

## 2. Architectural decisions

- One Git monorepo; pnpm workspaces for TypeScript; Python backend managed with uv. Pin supported tool versions and commit lockfiles. Use Vite, React and TypeScript for the learner PWA; FastAPI/PostgreSQL and React instructor dashboard when their milestones arrive.
- One learner application shell, with independently testable activity modules. The shell owns navigation and application lifecycle; activities own their interaction, domain semantics, feedback and evaluation. Lazy-load activities where useful; do not require network access to run a cached activity.
- Keep the backend deployment-independent, containerized and optional for learning. Static learner deployment is proposed; production hosting and privacy approval remain open.
- Keep content in version-controlled YAML, validated and compiled to immutable release bundles. Driver’s Ed owns its schema and taxonomy initially; stable concept identifiers should be namespaced or explicitly mapped across future activities.
- Share infrastructure only where there is a concrete need. No universal question/answer schema, plugin marketplace, dynamic plugin loading, cross-activity mastery algorithm or simulation framework in the first release.
- Prefer explicit module interfaces and pure domain logic. No runtime AI, grading or student authentication. Preserve pseudonymous aggregate analytics requirements in the activity plan.

## 3. Repository layout

Create only the files and directories needed by the current milestone. The following is the intended layout, not a scaffolding checklist.

```text
architinker/
  AGENTS.md
  README.md
  package.json
  pnpm-workspace.yaml
  pnpm-lock.yaml
  .gitignore
  .editorconfig
  .devcontainer/
  .github/workflows/
  docs/
    plans/ARCHITINKER-PLAN.md
    plans/DRIVERS-ED-PLAN.md
    adr/
  apps/
    learner/             # shell and PWA
    instructor/          # M7
  activities/
    drivers-ed/          # activity UI, domain, tests
  content/
    drivers-ed/          # schema, taxonomy, questions, learning config
  packages/
    contracts/           # only genuinely shared contracts as needed
  tools/
    content/             # validation and later review tooling
  services/
    backend/             # M6
  tests/e2e/
  compose.yaml           # when services are needed
```

Dependency direction: learner shell imports the activity through its public entry point; activity must not import shell internals. Domain logic must not depend on React, browser storage or HTTP. Adapters implement domain-facing persistence and transport interfaces. Content compiler produces validated artifacts consumed by the activity and later backend. Instructor UI communicates with backend through API contracts, not database access. Enforce boundaries through package exports and targeted lint/test checks. Avoid cross-package deep imports and circular dependencies.

## 4. Initial activity integration

Use a stable activity ID `drivers-ed` and a route such as `/activities/drivers-ed` (choose a static-host-compatible routing strategy in S0). The learner landing page presents the activity name and purpose and links to it; no unavailable activities are advertised as playable. A minimal static registry may map ID, title, description and entry component; do not generalize beyond this until a second activity exists.

Keep question IDs scoped to the activity. Persist progress and sessions under activity-aware keys; retain one installation identity and active cohort per application. Include `activity_id` in future analytics events and release manifests. Preserve question revision, evidence version and algorithm version semantics. Do not combine mastery across activities without a validated pedagogical mapping. Driver’s Ed retains four-way classification, contextual stages and all feedback requirements in its companion plan. Architectural drivers are not a fifth classification category; do not imply every functional requirement is architecturally significant.

## 5. S0 — Repository foundation (first Codex task)

1. Inspect existing repository, git status and available tools; do not overwrite existing work. If plans are supplied at the root, place copies under `docs/plans/` and document the authoritative location.
2. Establish root package/workspace configuration, pinned Node/pnpm versions, TypeScript configuration, formatting/linting and a reproducible devcontainer. Prefer pnpm scripts alone initially; defer Turborepo until task orchestration warrants it.
3. Create the minimal learner shell and Driver’s Ed package with a clearly marked non-playable development landing view. Establish public entry point and dependency boundaries. Do not implement swipe interaction yet.
4. Add CI for clean frozen-lockfile installation, formatting/lint, type checking, unit tests and production build. Provide a smoke test for shell navigation and a domain boundary test. Document local commands and static deployment assumptions.
5. Add root `AGENTS.md`, activity-specific instructions, ADRs for monorepo, module boundaries and deferred abstraction, and a milestone status record. No credentials, paid services, live deployment or analytics collection.

Acceptance: a clean checkout builds and runs via documented commands; learner shell opens Driver’s Ed development view on mobile and desktop; CI commands execute locally; activity boundary is testable; no other activity is implemented; report actual test results and stop for owner review. If tools are unavailable, report the blocker rather than claim success. S0 does not require PostgreSQL or a running backend.

## 6. Subsequent delivery

After S0 approval, execute M0–M8 from `DRIVERS-ED-PLAN.md`. M0 adds the activity schema, taxonomy, validation pipeline and synthetic fixtures, reusing S0 foundations. M1 introduces the playable classification experience. Later milestones introduce persistence, adaptation, review tooling, analytics and instructor administration in the agreed order. Every milestone ends with a working demonstration, tests, documentation, deviations and explicit human approval. Do not begin the next milestone automatically.

When a second activity is separately authorized, compare its response model and evaluation needs with Driver’s Ed before extracting reusable learning services. Prefer learning evidence as a future integration boundary over forcing identical response models. The second activity is not authorized by this plan.

## 7. Codex operating instructions

Root AGENTS.md should require reading both plans, preserving agreed requirements, respecting activity boundaries, small reviewable changes, explicit ADRs for consequential decisions and reporting tests actually run. Activity instructions should reference its detailed pedagogical contract. Ask one substantive question at a time when a material ambiguity blocks the current milestone; choose and document routine reversible defaults without unnecessary questions. Never silently change privacy, pedagogical semantics, deployment or scope. Use synthetic data until institutional approval; never deploy or collect live student data without authorization.

## 8. Provisional decisions and blockers

Working names, route convention, package names, exact tool versions and CI details are proposed defaults. pnpm workspaces and deferred Turborepo are recommendations, not prior explicit selections. No approved question bank is supplied. Production hosting, instructor identity, privacy/consent, retention and reporting thresholds remain unresolved; they do not block S0. No repository has been initialized or software tested by this planning task.
