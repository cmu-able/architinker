# ADR 0001 — Monorepo and workspace toolchain

**Status** Accepted for S0.

Use a Git monorepo with pnpm workspaces for the learner application and activity packages. Pin Node in `.nvmrc`, pnpm in `package.json`, and dependencies via `pnpm-lock.yaml`. Use root pnpm scripts for orchestration. The devcontainer and CI use the same Node and pnpm releases as local development.

One checkout keeps app, activity, and eventual versioned content changes reviewable together. The learner will have an independent static build. Add uv and a backend workspace when the backend milestone calls for them. Revisit task orchestration when the pnpm scripts are insufficient.
