# ADR 0005 — Activity-local formal verification tooling

**Status** Accepted for the owner-requested tooling setup.

Use PDD Kit's pinned LemmaScript and Lean toolchain for supported TypeScript
domain logic. Keep the Lake package beside the Driver’s Ed package manifest,
and generated Lean beside the TypeScript it translates. The running application
continues to use the original TypeScript. No application or domain module
imports proof tools or Lean artifacts.

Install the tools outside the repository. Let PDD Kit configure ignored local
dependency overrides; do not commit machine-specific paths or downloaded
toolchains. Keep the package's Lean toolchain pin in version control.

The initial `proof:check` target checks translation and trust accounting for
the existing activity ID only. It establishes that the tools work together.
It makes no claim about classification, session behavior, UI, or content
validation. Keep it separate from the ordinary application check until actual
behavioral proofs have been specified, reviewed, and integrated.

Document translation refusals and numeric assumptions. Preserve the content
and domain guarantees when choosing supported representations. A separate
copy of an algorithm is not evidence that the application implementation is
correct. Any future extraction of pure session transitions remains owned by
Driver’s Ed and must use the existing activity public exports.

Upgrade the Node pin to `26.15.1`, matching the owner's runtime and the
[current LTS release](https://nodejs.org/en/about/previous-releases). Keep
`.nvmrc`, the package engine, CI, and the development container aligned under
ADR 0001. Retain the existing pnpm and dependency pins; the current Node types
remain sufficient for the APIs used by this change.

The development container retains a digest pin. Verify the multi-platform
index digest directly with `docker buildx imagetools inspect node:26.15.1-bookworm`;
the registry reports `sha256:46b1474ea201f33d5e7e48161021d9951de265d886ec0e638ebfb430ac3e84be`.
This replaces the incorrect digest obtained from the initial web metadata.
The container rebuild still needs to be exercised separately from the local
Node checks.

This tooling setup does not authorize a new learning milestone, deployment,
analytics collection, or changes to pedagogy.

## Classification-outcome proof extension

The owner subsequently requested classification-outcome verification. Isolate
the existing decision body in `src/domain/classification-outcome.ts` so its
proof does not require translating content tuples, shuffling, or UI code.
Use a minimal readonly answer-list input for the decision rule. Keep
`ClassificationStage`'s nonempty accepted tuple and the existing activity-facing
signature through a typed alias to that exact function, with no wrapper logic.

Keep formal examples pure and beside the source; execute them from the existing
Node test directory. This preserves the domain's independence from Node APIs.
Retain exact category and outcome unions. Singleton example parameters and
typed literals avoid a confirmed imported-enum ordering bug in the pinned
translator. False claims compile separately and must be rejected.

This proof-only slice updates the local proof commands. Application CI remains
unchanged; adding its proof-tool installation and gate is a separate integration
step. The automated code mutator has no sites for this implementation; report
that refusal alongside manual mutation checks rather than claim its gate passed.
