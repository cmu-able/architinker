# ADR 0004 — Driver’s Ed content pipeline

**Status** Accepted for M0. Updated for M2 review.

Keep the authored YAML, versioned taxonomy, and Zod schemas in `content/drivers-ed/`. The schemas provide the runtime structural checks and generate JSON Schema for editors. The Driver’s Ed command in `tools/content/` handles file IO, validates relationships that span records, and compiles the approved subset. This follows ADR 0003 and keeps the activity’s domain and public learner interface independent of the authoring tool and its dependencies.

Identify a bundle with the activity ID, author-supplied bank version, and embedded versioned taxonomy. Sort questions by ID and JSON object keys by code unit. Preserve authored array order within questions and taxonomy, including stage order. Emit UTF-8 JSON with a final newline and no build timestamp or source path. Validate the complete bank before emitting any JSON. An approved question can link only to another approved question so every related-question link resolves in the bundle.

The compiler checks plausible revision and evidence declarations within a bank. Comparing declarations against published revisions and maintaining release manifests with content hashes and algorithm versions are M5 work.

The default learner build and local development server use the compiler’s approved question list at build time. The shell passes questions with their ordered stages, concept tags, and quality attribute subtype tags through the activity’s public view in stable question ID order. The activity owns filtering, shuffles questions as units, controls stage reveals, and counts a question when its final stage is completed. The `drivers-ed-preview` mode uses two synthetic questions for interaction testing, including a two-stage question, and writes its build to a separate directory.

The Driver’s Ed content defines the versioned guided sequence. The learner build validates its concept IDs against the taxonomy and passes the ordered definitions for concepts represented in the bundled questions. The activity owns entry, topic choice, and progression between guided sessions.

Instructor pilot builds can set a prefilled Google Forms responder link. The learner build enriches the validated stages with links containing their question references. The activity presents the link on feedback, and instructors submit their proposed classification and rationale through the form.
