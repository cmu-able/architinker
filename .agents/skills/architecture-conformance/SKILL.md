---
name: architecture-conformance
description: Review ArchiTinker changes that affect module ownership, imports, public interfaces, or architectural decisions. Run the repository architecture check and apply the relevant ADRs.
---

# Architecture conformance

1. Read [the boundary ADR](../../../docs/adr/0002-learner-and-activity-boundaries.md), [the shared-abstractions ADR](../../../docs/adr/0003-defer-shared-learning-abstractions.md), and the guidance nearest the files under review.
2. Compare the diff against those decisions. The learner owns navigation and lifecycle. Driver’s Ed owns its view and domain behavior. Keep platform APIs out of the domain and import the activity through its package root.
3. Run `pnpm check:architecture`. For a new rule or strengthened boundary, include an allowed case and a meaningful rejected case where existing tests leave a gap.
4. Assess ownership decisions the checker cannot infer. Flag responsibilities placed in the wrong module, unnecessary public exports, and shared abstractions without a concrete consumer.
5. Report actionable findings with file references and the relevant ADR. Bring deliberate architectural changes to the owner for review.
