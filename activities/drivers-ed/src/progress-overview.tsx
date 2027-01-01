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
  showMastery = true,
}: {
  questions: readonly ClassificationQuestion[];
  showMastery?: boolean;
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
      <p>Your saved progress could not be loaded. You can still practice.</p>
    );
  if (history.status === "loading")
    return showMastery ? <p role="status">Loading progress…</p> : null;
  return (
    <>
      {history.includesUnsaved && (
        <p role="status" aria-label="Unsaved answers">
          Some answers are not saved. Return to Drivers Ed and retry saving
          before you close it.
        </p>
      )}
      {showMastery && (
        <LearningOverview questions={questions} attempts={history.attempts} />
      )}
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
    ? "Try adaptive practice to review earlier questions alongside new examples."
    : developing
      ? `Try focused practice on ${conceptLabel(developing.concept)} with new examples.`
      : "Try adaptive practice for new examples. It will add review questions over time.";
  const configuration = pilotLearningConfiguration;
  return (
    <section className="drivers-ed-mastery" aria-label="Concept mastery">
      <h3>Concept mastery</h3>
      <p>
        {count("unexplored")} unexplored · {count("developing")} developing ·{" "}
        {count("proficient")} proficient · {count("established")} established
      </p>
      <p role="note" aria-label="Recommended practice">
        {recommendation}
      </p>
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
          To reach proficient, try at least {configuration.minimumExamples}{" "}
          different examples and reach {configuration.minimumAccuracy * 100}%
          success in both recent first answers and recent practice. Established
          also needs successful scheduled reviews on{" "}
          {configuration.establishedReviewQuestions} different questions and
          successful answers in {configuration.establishedDomains} domains. At
          least {configuration.establishedDays} days must pass between your
          first example and a successful review.
        </p>
        <p>
          Correct and justifiable answers both count as successful. Later stages
          of a question and immediate retries do not count as new examples. You
          can use any practice mode at any mastery level. Time away does not
          lower your mastery.
        </p>
      </details>
    </section>
  );
}
