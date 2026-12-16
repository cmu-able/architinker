# ADR 0002 — Learner and Driver’s Ed module boundaries

**Status** Accepted for S0.

The Vite and React learner shell owns routing. It imports `@architinker/drivers-ed` through the package root. The activity owns its view, and its `src/domain/` uses only language and platform-neutral APIs. The domain compiles without browser or Node types. The boundary tests check package direction and domain imports.

Use `#/activities/drivers-ed` and relative Vite assets. The route works below a static path prefix without server rewrite rules. The development preview has one bundled activity and carries no user state. Service worker and offline behavior belong to M3.
