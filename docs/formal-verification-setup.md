# Formal verification setup

Use the Node and pnpm versions pinned in the repository. From the repository
root:

```sh
nvm install
nvm use
pnpm install --frozen-lockfile
```

Start Codex or other proof clients from this same shell after `nvm use` so
their subprocesses also use the pinned Node version.

PDD Kit's CLI must be installed and available on `PATH`. If it was installed
in the normal user location but the shell cannot find it:

```sh
export PATH="$HOME/.local/bin:$PATH"
pdd-kit --help
```

Install the pinned LemmaScript, Lean, and prebuilt proof dependencies, then
check the classification outcome target:

```sh
pnpm proof:setup
pnpm proof:spec
pnpm proof:check
```

`proof:check` checks the actual `classificationOutcome` implementation and its
six formal examples, and rejects two deliberately false examples. `proof:spec`
checks the examples and false claims using only the imported function contract.
The activity keeps its original import path and calls the same proven function.
Session state, filtering, shuffle, and browser behavior are outside this proof.

The activity's Lake configuration and Lean toolchain pin live beside its
`package.json`. Generated Lean files live beside their TypeScript sources.
Do not edit generated files. `.lake/` and `.pdd-kit/` hold local build state
and machine-specific dependency paths; Git ignores them.

For the backend's authoritative tool versions, installation requirements, and
full check/prove commands:

```sh
pdd-kit tool lemmascript knowledge activities/drivers-ed/src/domain/classification-outcome.ts
```

For direct use of PDD Kit's pinned `lsc`, load the environment printed by the
installed CLI:

```sh
proof_env="$("$HOME/.local/bin/pdd-kit" tool env)"
test -n "$proof_env" && eval "$proof_env"
lsc version
```

Run the domain diagnostics with:

```sh
pnpm proof:report
```

The report command includes the axioms and assumptions of the classifier and
its examples. It can exit 0 while reporting problems; the proof verdict comes
from `proof:check`.

The backend readiness command can also discover and build the committed Lake
configuration:

```sh
pdd-kit tool lemmascript ready
```

The current PDD Kit readiness command lists only tracked Lake configurations.
When adding a new package, track its `lakefile.lean` before running readiness.

Ordinary application checks remain:

```sh
pnpm check
```

Browser tests need permission to start localhost servers and Chromium. They
can also be run separately with `pnpm test:e2e`.

Proof checking is a separate local command in this proof-only slice. The
existing application CI does not yet install PDD Kit or gate formal proofs.
