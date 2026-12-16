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
  stage,
}: {
  stage?: ClassificationStage;
}) {
  const [answer, setAnswer] = useState<Category>();
  const feedback = useRef<HTMLElement>(null);

  useEffect(() => {
    if (answer) feedback.current?.focus();
  }, [answer]);

  return (
    <>
      <h1>Driver’s Ed</h1>
      <p>
        Practice classifying candidate architectural drivers and requirements.
      </p>
      <p role="note">
        {stage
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
              ref={feedback}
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
            </section>
          ) : (
            <div className="drivers-ed-card drivers-ed-question">
              <p id="drivers-ed-statement">{stage.statement}</p>
            </div>
          )}
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              data-category={category}
              disabled={answer !== undefined}
              onClick={() => setAnswer((committed) => committed ?? category)}
            >
              <span>{categoryLabels[category]}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
