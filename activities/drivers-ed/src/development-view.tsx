import { useEffect, useRef, useState } from "react";
import {
  categoryLabels,
  classificationOutcome,
  type Category,
  type ClassificationStage,
} from "./domain/classification.ts";
import "./development-view.css";

const categories = ["BC", "FR", "QA", "TC"] as const;

export function DriversEdDevelopmentView({
  stages = [],
}: {
  stages?: readonly ClassificationStage[];
}) {
  const [{ index, answer }, setAttempt] = useState<{
    index: number;
    answer?: Category;
  }>({ index: 0 });
  const stage = stages[index];
  const card = useRef<HTMLElement>(null);

  useEffect(() => {
    if (answer || index > 0) card.current?.focus();
  }, [answer, index]);

  return (
    <>
      <h1>Driver’s Ed</h1>
      <p>
        Practice classifying candidate architectural drivers and requirements.
      </p>
      <p role="note">
        {stages.length > 0
          ? "Development preview. This example uses synthetic content."
          : "Development preview. Practice is unavailable in this build."}
      </p>
      {stage && (
        <div
          className="drivers-ed-board"
          role="group"
          aria-label="Classification"
          aria-describedby={answer ? undefined : "drivers-ed-statement"}
        >
          {answer ? (
            <section
              className="drivers-ed-card"
              ref={card}
              tabIndex={-1}
              aria-labelledby="drivers-ed-feedback"
              aria-describedby="drivers-ed-outcome drivers-ed-accepted drivers-ed-rationale drivers-ed-takeaway"
            >
              <h2 id="drivers-ed-feedback">Feedback</h2>
              <p id="drivers-ed-outcome">
                {classificationOutcome(stage, answer)}
              </p>
              <dl id="drivers-ed-accepted">
                <dt>Accepted classification</dt>
                <dd>
                  {stage.accepted
                    .map((category) => categoryLabels[category])
                    .join(", ")}
                </dd>
              </dl>
              <p id="drivers-ed-rationale">
                {stage.feedback[answer].rationale}
              </p>
              <p id="drivers-ed-takeaway">{stage.takeaway}</p>
              <button
                type="button"
                onClick={() =>
                  setAttempt((current) =>
                    current.index === index && current.answer
                      ? { index: index + 1 }
                      : current,
                  )
                }
              >
                {index + 1 < stages.length ? "Next" : "Finish"}
              </button>
            </section>
          ) : (
            <section
              className="drivers-ed-card drivers-ed-question"
              ref={card}
              tabIndex={-1}
              aria-label="Question"
              aria-describedby="drivers-ed-statement"
            >
              <p id="drivers-ed-statement">{stage.statement}</p>
            </section>
          )}
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              data-category={category}
              disabled={answer !== undefined}
              onClick={() =>
                setAttempt((current) =>
                  current.index === index && !current.answer
                    ? { index, answer: category }
                    : current,
                )
              }
            >
              <span>{categoryLabels[category]}</span>
            </button>
          ))}
        </div>
      )}
      {!stage && index > 0 && (
        <section
          className="drivers-ed-card"
          ref={card}
          tabIndex={-1}
          aria-labelledby="drivers-ed-complete"
        >
          <h2 id="drivers-ed-complete">Practice complete</h2>
          <p>You classified {stages.length} practice questions.</p>
        </section>
      )}
    </>
  );
}
