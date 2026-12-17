# ArchiTinker repository instructions

- Read [the suite plan](docs/plans/ARCHITINKER-PLAN.md), [the Driver’s Ed plan](docs/plans/DRIVERS-ED-PLAN.md), and [milestone status](docs/milestones.md) before making changes. The copies under `docs/plans/` are authoritative.
- Preserve agreed requirements. Treat proposed defaults as provisional and document routine, reversible choices. Ask the owner one substantive question at a time when a material ambiguity blocks the current milestone. Obtain approval before changing pedagogy, privacy, scope, or deployment.
- Keep changes small and reviewable. Record consequential architectural choices in an ADR. Stop for owner review at each milestone and wait for approval before implementing the next one.
- The learner shell owns navigation and lifecycle and uses activity public exports. Activities own interaction, feedback, and evaluation. Keep domain logic independent of React, browser storage, and HTTP. Place shared code in a shared package only when specific consumers require it.
- Keep TypeScript’s strict compiler options enabled. Use precise domain types and tagged unions for mutually exclusive states. Treat external data as `unknown` until validated. Narrow values before use and document any necessary type cast at the cast site. Run `pnpm typecheck` and `pnpm lint` for TypeScript changes.
- Use the architecture-conformance skill for changes to module ownership, imports, or public interfaces. Run `pnpm check:architecture` and review the diff against the relevant ADRs.
- For behavior changes, reproduce one failure through a public interface, make the smallest complete fix, and verify it passes. Keep the regression test with the fix. Use the [contributor workflow](docs/contributing.md) to prepare and verify focused PRs.
- Use synthetic data during development. Deployment and collection of live student data require authorization and applicable institutional approval.
- Run the checks relevant to the change. Report the commands actually run, their results, and any remaining issues or deviations.
