# Driver’s Ed activity instructions

- Follow the [Driver’s Ed plan](../../docs/plans/DRIVERS-ED-PLAN.md) for the activity’s pedagogical contract and the [suite plan](../../docs/plans/ARCHITINKER-PLAN.md) for repository boundaries. Check [milestone status](../../docs/milestones.md) for current scope.
- Preserve the four classification categories, contextual stages, and answer-specific feedback when their milestone is authorized. Architectural significance is a separate judgment from classification. Respect question revision, evidence version, and algorithm version semantics as those features arrive.
- Export the supported shell interface through `src/index.ts`. Keep UI and adapters outside `src/domain/`, and keep the activity independent of the learner shell.
- Maintain activity tests with the code they cover. Use synthetic fixtures and keep human approval separate from content validation when authoring begins.
