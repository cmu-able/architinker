# Driver’s Ed content

Run these commands from the repository root after installing the pinned tools and dependencies.

```sh
pnpm content:validate
pnpm --silent content:build
pnpm content:validate tools/content/tests/fixtures/missing-feedback.yaml
```

The first command validates the one-question synthetic draft bank. The second prints a JSON bundle with the versioned taxonomy and an empty `questions` array because the draft has no human approval. The last command exits with status 1 and reports `questions.0.stages.0.feedback.QA`. To see the approved-content path, run `node --test tools/content/tests/content.test.mjs`. The test uses temporary records with simulated review metadata, checks exact output bytes across reordered input, and verifies that an invalid bank produces no bundle.

## Authoring

Use [bank.yaml](bank.yaml) as an example. Keep question IDs stable and unique within Driver’s Ed. Use stable stage IDs within a question and list stages in reveal order. Every stage needs an accepted classification, a defensible list disjoint from the accepted list, and a rationale for each of TC, BC, FR, and QA. Subsequent stages need additional context and an assumption explanation. Use the IDs in [taxonomy.yaml](taxonomy.yaml) for concepts, QA subtypes, and misconceptions. YAML aliases are disabled.

Use `initial` for revision 1 and evidence version 1. Increase the revision for published edits. Use `editorial` for edits that preserve evidence and `substantive` for changes that alter assessed meaning, classification, or misconception. Substantive edits increase the evidence version. Record the reviewer and review date for human-reviewed and approved content. The validator checks the metadata and bank consistency. Approval is a human decision. Historical revision comparison and release manifests are scheduled for M5.

Export the structural JSON Schemas from the same definitions used by the validator.

```sh
pnpm --silent content:schema bank
pnpm --silent content:schema taxonomy
```

Use `pnpm content:validate path/to/bank.yaml` for full validation, including reference, stage, and revision checks. Use `pnpm --silent content:build path/to/bank.yaml` to compile that bank. The [content pipeline ADR](../../docs/adr/0004-drivers-ed-content-pipeline.md) records the bundle format and ownership.
