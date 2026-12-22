# Driver’s Ed content

Run these commands from the repository root after installing the pinned tools and dependencies.

```sh
pnpm content:validate
pnpm --silent content:build
pnpm content:validate tools/content/tests/fixtures/missing-feedback.yaml
```

The first command validates all questions, including drafts. The second prints the deterministic bundle with the versioned taxonomy and the current 140 approved questions. The last command exits with status 1 and reports `questions.0.stages.0.feedback.QA`. Run `node --test tools/content/tests/content.test.mjs` to check output ordering, approval filtering, and validation failures.

The owner approved the first M1 set on 2026-12-16. It includes four questions per classification across six domains. The subsequent [corpus reviews](CORPUS.md#starting-bank) brought the approved bank to 140 questions. Lowercase `ar-` identifiers retain the source question numbers. The two `synthetic-` questions support interaction testing in the separate `drivers-ed-preview` mode.

## Authoring

The [quality mapping inventory](QA-MAPPINGS.md) lists the reviewed scenario tags for all 140 questions and defines how they are used in focused practice.

The [original 32-question seed](architecture-question-bank.json) supplies IDs `ar-001` through `ar-032` in the YAML bank. The [corpus review guide](CORPUS.md) maps the seed and expansion questions to proposed quality coverage and gives the criteria for reviewing questions.

Use [bank.yaml](bank.yaml) as an example. Keep question IDs stable and unique within Driver’s Ed. Use stable stage IDs within a question and list stages in reveal order. Every stage needs an accepted classification, a defensible list disjoint from the accepted list, and a rationale for each of TC, BC, FR, and QA. Subsequent stages need additional context and an assumption explanation. Use the IDs in [taxonomy.yaml](taxonomy.yaml) for concepts, QA subtypes, and misconceptions. YAML aliases are disabled.

Use `initial` for revision 1 and evidence version 1. Increase the revision for published edits. Use `editorial` for edits that preserve evidence and `substantive` for changes that alter assessed meaning, classification, or misconception. Substantive edits increase the evidence version. Record the reviewer and review date for human-reviewed and approved content. The validator checks the metadata and bank consistency. Approval is a human decision. Historical revision comparison and release manifests are scheduled for M5.

Export the structural JSON Schemas from the same definitions used by the validator.

```sh
pnpm --silent content:schema bank
pnpm --silent content:schema taxonomy
```

Use `pnpm content:validate path/to/bank.yaml` for full validation, including reference, stage, and revision checks. Use `pnpm --silent content:build path/to/bank.yaml` to compile that bank. The [content pipeline ADR](../../docs/adr/0004-drivers-ed-content-pipeline.md) records the bundle format and ownership.
