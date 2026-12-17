# ADR 0004 — Driver’s Ed content pipeline

**Status** Proposed for M0 review.

Keep the authored YAML, versioned taxonomy, and Zod schemas in `content/drivers-ed/`. The schemas provide the runtime structural checks and generate JSON Schema for editors. The Driver’s Ed command in `tools/content/` handles file IO, validates relationships that span records, and compiles the approved subset. This follows ADR 0003 and keeps the activity’s domain and public learner interface independent of the authoring tool and its dependencies.

Identify a bundle with the activity ID, author-supplied bank version, and embedded versioned taxonomy. Sort questions by ID and JSON object keys by code unit. Preserve authored array order within questions and taxonomy, including stage order. Emit UTF-8 JSON with a final newline and no build timestamp or source path. Validate the complete bank before emitting any JSON. An approved question can link only to another approved question so every related-question link resolves in the bundle.

The compiler checks plausible revision and evidence declarations within a bank. Comparing declarations against published revisions and maintaining release manifests with content hashes and algorithm versions are M5 work.

The `drivers-ed-preview` build mode reuses bank validation at build time and passes one synthetic stage through the activity’s public view. Its build output is separate from the default learner build and the approved bundle.
