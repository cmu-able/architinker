import { pilotLearningConfiguration } from "../../../content/drivers-ed/learning.ts";
import { useEffect, useState } from "react";
import type { ClassificationQuestion } from "./domain/classification.ts";
import {
  evaluateLearning,
  type LearningAttempt,
} from "./domain/learning-engine.ts";
import {
  loadAttempts,
  currentLearningAttempts,
} from "./persistence/progress-store.ts";

function conceptLabel(concept: string) {
  const words = concept.replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

type OverviewHistory =
  | { readonly status: "loading" }
  | { readonly status: "unavailable" }
  | {
      readonly status: "available";
      readonly attempts: readonly LearningAttempt[];
      readonly includesUnsaved: boolean;
    };

/** Activity-owned summary: the shell supplies content and retains all navigation. */
export function DriversEdProgressOverview({
  questions,
}: {
  questions: readonly ClassificationQuestion[];
}) {
  const [history, setHistory] = useState<OverviewHistory>({
    status: "loading",
  });
  useEffect(() => {
    let active = true;
    loadAttempts().then(
      (durable) => {
        const attempts = currentLearningAttempts();
        const durableIds = new Set(durable.map(({ id }) => id));
        if (active)
          setHistory({
            status: "available",
            attempts,
            includesUnsaved: attempts.some(({ id }) => !durableIds.has(id)),
          });
      },
      () => {
        if (active) setHistory({ status: "unavailable" });
      },
    );
    return () => {
      active = false;
    };
  }, []);
  if (history.status === "unavailable")
    return (
      <p>
        Learning evidence could not be read from this device. Practice remains
        available.
      </p>
    );
  if (history.status === "loading")
    return <p role="status">Loading learning evidence…</p>;
  return (
    <>
      {history.includesUnsaved && (
        <p role="status">
          Includes unsaved answers held in this tab. Return to Driver’s Ed to
          retry saving before closing this page.
        </p>
      )}
      <LearningOverview questions={questions} attempts={history.attempts} />
    </>
  );
}

export function LearningOverview({
  questions,
  attempts,
}: {
  questions: readonly ClassificationQuestion[];
  attempts: readonly LearningAttempt[];
}) {
  const now = Date.now();
  const state = evaluateLearning(questions, attempts, {
    now: () => now,
    seed: 0,
    configuration: pilotLearningConfiguration,
  });
  const count = (level: string) =>
    state.concepts.filter((concept) => concept.level === level).length;
  const hasDue = state.reviews.some(({ dueAt }) => dueAt <= now);
  const developing = state.concepts.find(({ level }) => level === "developing");
  const recommendation = hasDue
    ? "Recommended next: adaptive practice. Spaced reviews are available; mix them with fresh examples. There is no catch-up debt."
    : developing
      ? `Recommended next: focused practice on ${conceptLabel(developing.concept)}. Build consistent evidence with fresh examples.`
      : "Recommended next: adaptive practice. Build breadth with fresh examples and contrasts; spaced reviews become available over time.";
  const configuration = pilotLearningConfiguration;
  return (
    <section className="drivers-ed-mastery" aria-label="Concept mastery">
      <h3>Concept mastery</h3>
      <p>
        {count("unexplored")} unexplored · {count("developing")} developing ·{" "}
        {count("proficient")} proficient · {count("established")} established
      </p>
      <p>{recommendation}</p>
      <details>
        <summary>Evidence by concept</summary>
        <ul>
          {state.concepts.map((concept) => (
            <li key={concept.concept}>
              <strong>{conceptLabel(concept.concept)}</strong>: {concept.level}.{" "}
              {concept.reason} {concept.distinctExamples} distinct example
              {concept.distinctExamples === 1 ? "" : "s"}.
              {concept.distinctExamples > 0 &&
                ` ${Math.round(concept.firstAttemptAccuracy * 100)}% first-response success.`}
            </li>
          ))}
        </ul>
        <p>
          Proficiency needs {configuration.minimumExamples} distinct examples
          and at least {configuration.minimumAccuracy * 100}% success in the
          recent evidence window. Established mastery adds successful due
          reviews on {configuration.establishedReviewQuestions} different
          questions, {configuration.establishedDomains} domains, and at least{" "}
          {configuration.establishedDays} days of evidence.
        </p>
        <p>
          Correct and justifiable responses both count. Contextual stages and
          immediate retries do not add distinct examples. Long gaps alone do not
          lower mastery. These labels guide practice; every mode stays
          available.
        </p>
      </details>
    </section>
  );
}
