Status: ready to prove

# Classification outcome specification

| Author(s)                | Tags                                      |
| ------------------------ | ----------------------------------------- |
| ArchiTinker owner; Codex | `classification`, `domain`, `lemmascript` |

# Summary

- **What it does:** Returns the classification outcome from accepted and defensible membership.
- **Entrypoints:**
  - `classificationOutcome`: Returns Correct, Defensible, or Incorrect for the supplied answer.

[Plan](__plan__.md) · [Research](../../../../research/activities/drivers-ed/domain/classification_outcome.md) · [Proof strategy](../../../../research/activities/drivers-ed/domain/classification_outcome.md#proof-strategy)

```mermaid
flowchart LR
  A[Driver's Ed feedback] --> B[classificationOutcome]
  B --> C[Correct, Defensible, or Incorrect]
```

**Caption:** The activity calls the same function that the checker verifies. React and content parsing remain outside this proof.

Scope is this decision function and the examples that constrain its contract.
The function reads two finite readonly arrays of category labels and returns one outcome.
It performs no I/O. External unvalidated JavaScript values, proxies, accessors, and modified built-ins are excluded.
Runtime immutability is separately regression-tested; it is not an additional postcondition.

## Decisions

- The owner requested classification-outcome verification after reviewing the proposed starter target. Existing classification semantics remain unchanged.
- The outcome function moves into its own activity-owned domain module. The existing activity import path resolves to that function.
- Production stages retain nonempty accepted labels, nonempty stages, and schema validation of disjoint label sets.
- The decision rule also handles empty and overlapping arrays. These generalizations describe its existing runtime behavior; they do not permit invalid production content.
- This is a proof-only slice with local proof commands. Application CI remains unchanged.
- Category labels remain exactly TC, BC, FR, and QA. No learning milestone, privacy setting, or deployment changes.
- The plain-data and unchanged-built-in assumptions are recorded below. No arithmetic assumptions are required by this function.

# Entrypoints

## 1. [`classificationOutcome`](https://github.com/cmu-able/architinker/blob/e856b69437ba42188b71dfab3a76706a960907b1/activities/drivers-ed/src/domain/classification-outcome.ts#L1-L23)

- **Description:** Returns Correct, Defensible, or Incorrect for the supplied answer.

### Formal Spec

<details>
<summary>Formal spec</summary>

[Source](https://github.com/cmu-able/architinker/blob/e856b69437ba42188b71dfab3a76706a960907b1/activities/drivers-ed/src/domain/classification-outcome.ts#L1-L23)

```typescript
// Accepted answers are Correct, including when also listed as defensible.
//@ ensures (\result === "Correct") <==> stage.accepted.includes(answer)
// Only unaccepted defensible answers are Defensible.
//@ ensures (\result === "Defensible") <==> (!stage.accepted.includes(answer) && stage.defensible.includes(answer))
// Answers in neither list are Incorrect.
//@ ensures (\result === "Incorrect") <==> (!stage.accepted.includes(answer) && !stage.defensible.includes(answer))
export function classificationOutcome(
  stage: ClassificationAnswers,
  answer: Category,
): ClassificationOutcome;
```

</details>

### Invariants

<details>
<summary>Accepted answers are Correct, including when also listed as defensible.</summary>

```mermaid
flowchart LR
  A[Answer membership] --> B[Classification outcome]
```

**Caption:** Membership determines the returned outcome; no context is inferred.

**Formal spec**

[Source](https://github.com/cmu-able/architinker/blob/e856b69437ba42188b71dfab3a76706a960907b1/activities/drivers-ed/src/domain/classification-outcome.ts#L1-L23)

```typescript
// Accepted answers are Correct, including when also listed as defensible.
//@ ensures (\result === "Correct") <==> stage.accepted.includes(answer)
//@ ensures (\result === "Defensible") <==> (!stage.accepted.includes(answer) && stage.defensible.includes(answer))
//@ ensures (\result === "Incorrect") <==> (!stage.accepted.includes(answer) && !stage.defensible.includes(answer))
export function classificationOutcome(
  stage: ClassificationAnswers,
  answer: Category,
): ClassificationOutcome;
```

**Tests**

<details>
<summary>Scenario: An accepted functional requirement is Correct</summary>

```gherkin
@test @proved @spotAccepted
Scenario: An accepted functional requirement is Correct
  Given accepted FR and defensible BC
  When the answer is FR
  Then the outcome is Correct
```

</details>

<details>
<summary>Scenario: A later accepted label is Correct</summary>

```gherkin
@test @proved @spotLaterAccepted
Scenario: A later accepted label is Correct
  Given accepted TC and QA with no defensible labels
  When the answer is QA
  Then the outcome is Correct
```

</details>

<details>
<summary>Scenario: Accepted membership takes precedence</summary>

```gherkin
@test @proved @spotAcceptedPrecedence
Scenario: Accepted membership takes precedence
  Given accepted FR and defensible FR
  When the answer is FR
  Then the outcome is Correct
```

</details>

<details>
<summary>Scenario: An accepted answer cannot be Incorrect</summary>

```gherkin
@test @refuted @refuteAccepted
Scenario: An accepted answer cannot be Incorrect
  Given accepted FR and defensible BC
  When the answer is FR
  Then the outcome is not Incorrect
```

</details>

</details>

<details>
<summary>Only unaccepted defensible answers are Defensible.</summary>

```mermaid
flowchart LR
  A[Answer membership] --> B[Classification outcome]
```

**Caption:** Membership determines the returned outcome; no context is inferred.

**Formal spec**

[Source](https://github.com/cmu-able/architinker/blob/e856b69437ba42188b71dfab3a76706a960907b1/activities/drivers-ed/src/domain/classification-outcome.ts#L1-L23)

```typescript
//@ ensures (\result === "Correct") <==> stage.accepted.includes(answer)
// Only unaccepted defensible answers are Defensible.
//@ ensures (\result === "Defensible") <==> (!stage.accepted.includes(answer) && stage.defensible.includes(answer))
//@ ensures (\result === "Incorrect") <==> (!stage.accepted.includes(answer) && !stage.defensible.includes(answer))
export function classificationOutcome(
  stage: ClassificationAnswers,
  answer: Category,
): ClassificationOutcome;
```

**Tests**

<details>
<summary>Scenario: A later defensible label is Defensible</summary>

```gherkin
@test @proved @spotLaterDefensible
Scenario: A later defensible label is Defensible
  Given accepted TC and defensible FR and BC
  When the answer is BC
  Then the outcome is Defensible
```

</details>

</details>

<details>
<summary>Answers in neither list are Incorrect.</summary>

```mermaid
flowchart LR
  A[Answer membership] --> B[Classification outcome]
```

**Caption:** Membership determines the returned outcome; no context is inferred.

**Formal spec**

[Source](https://github.com/cmu-able/architinker/blob/e856b69437ba42188b71dfab3a76706a960907b1/activities/drivers-ed/src/domain/classification-outcome.ts#L1-L23)

```typescript
//@ ensures (\result === "Correct") <==> stage.accepted.includes(answer)
//@ ensures (\result === "Defensible") <==> (!stage.accepted.includes(answer) && stage.defensible.includes(answer))
// Answers in neither list are Incorrect.
//@ ensures (\result === "Incorrect") <==> (!stage.accepted.includes(answer) && !stage.defensible.includes(answer))
export function classificationOutcome(
  stage: ClassificationAnswers,
  answer: Category,
): ClassificationOutcome;
```

**Tests**

<details>
<summary>Scenario: An unlisted technical constraint is Incorrect</summary>

```gherkin
@test @proved @spotIncorrect
Scenario: An unlisted technical constraint is Incorrect
  Given accepted FR and defensible BC
  When the answer is TC
  Then the outcome is Incorrect
```

</details>

<details>
<summary>Scenario: Empty decision lists yield Incorrect</summary>

```gherkin
@test @proved @spotEmptyChoices
Scenario: Empty decision lists yield Incorrect
  Given empty accepted and defensible lists
  When the answer is QA
  Then the outcome is Incorrect
```

</details>

<details>
<summary>Scenario: Empty choices cannot be Defensible</summary>

```gherkin
@test @refuted @refuteEmptyChoices
Scenario: Empty choices cannot be Defensible
  Given empty accepted and defensible lists
  When the answer is QA
  Then the claim that the outcome is Defensible must be rejected
```

</details>

</details>

# Glossary

<details>
<summary>Glossary</summary>

Shared vocabulary for humans and agents.

## Domain

**Category**:
One of TC (technical constraint), BC (business constraint), FR (functional requirement), or QA (quality attribute).

**ClassificationAnswers**:
The accepted and defensible category arrays read by the decision function.

**ClassificationOutcome**:
The returned Correct, Defensible, or Incorrect label.

**classificationOutcome**:
The function whose result the three equivalences characterize.

**stage**:
The supplied accepted and defensible arrays; production stages carry additional content and stronger validation.

**answer**:
The category chosen by the caller.

**accepted**:
Labels classified as Correct for the current stage.

**defensible**:
Labels classified as Defensible unless also accepted.

**includes**:
Membership using category equality, modeled by Lean array membership.

## Checking

**Invariant**:
A rule that the function must satisfy for every typed input.

**Test**:
A concrete example checked against the contract and executed by the runtime test harness.

**Formal spec**:
The three result equivalences attached to the TypeScript function.

## Relationships

- A production ClassificationStage is a ClassificationAnswers value with nonempty accepted labels and validated content.
- A successful classification is either Correct or Defensible; this function does not compute mastery or feedback text.

## Flagged ambiguities

- Overlapping labels are invalid production content. The existing direct-call behavior gives accepted labels precedence.

## Trusted Computing Base

**LemmaScript translation** _(assumed)_:
The pinned translator models the TypeScript membership tests and branch order faithfully. The generated Lean is inspected and the trust gate checks its supported subset. → [Contract](https://github.com/cmu-able/architinker/blob/e856b69437ba42188b71dfab3a76706a960907b1/activities/drivers-ed/src/domain/classification-outcome.ts#L1-L23)

**Plain typed inputs** _(assumed)_:
Inputs are ordinary data of the declared types, with no proxies, getters, or setters. JavaScript built-ins are unchanged. → [Contract](https://github.com/cmu-able/architinker/blob/e856b69437ba42188b71dfab3a76706a960907b1/activities/drivers-ed/src/domain/classification-outcome.ts#L1-L23)

**Lean kernel and library semantics** _(assumed)_:
The checker validates the generated verification conditions using the pinned Lean and LemmaScript libraries. → [Contract](https://github.com/cmu-able/architinker/blob/e856b69437ba42188b71dfab3a76706a960907b1/activities/drivers-ed/src/domain/classification-outcome.ts#L1-L23)

</details>
