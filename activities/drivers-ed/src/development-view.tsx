import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  categoryLabels,
  classificationOutcome,
  type Category,
  type ClassificationStage,
} from "./domain/classification.ts";
import "./development-view.css";

const answerControls = [
  { category: "BC", key: "ArrowUp" },
  { category: "FR", key: "ArrowLeft" },
  { category: "QA", key: "ArrowRight" },
  { category: "TC", key: "ArrowDown" },
] as const;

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

  function commitAnswer(category: Category) {
    setAttempt((current) =>
      current.index === index && !current.answer
        ? { index, answer: category }
        : current,
    );
  }

  function handleArrowKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;

    const control = answerControls.find(({ key }) => key === event.key);
    if (!control) return;

    event.preventDefault();
    if (!event.repeat) commitAnswer(control.category);
  }

  function advance() {
    setAttempt((current) =>
      current.index === index && current.answer
        ? { index: index + 1 }
        : current,
    );
  }

  function handleFeedbackKey(event: KeyboardEvent<HTMLElement>) {
    if (
      event.key !== "Enter" ||
      event.target !== event.currentTarget ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;

    event.preventDefault();
    if (!event.repeat) advance();
  }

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
          onKeyDown={answer ? undefined : handleArrowKey}
        >
          {answer ? (
            <section
              className="drivers-ed-card"
              ref={card}
              tabIndex={-1}
              aria-labelledby="drivers-ed-feedback"
              aria-describedby="drivers-ed-outcome drivers-ed-accepted drivers-ed-rationale drivers-ed-takeaway"
              aria-keyshortcuts="Enter"
              onKeyDown={handleFeedbackKey}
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
              <button type="button" onClick={advance}>
                {index + 1 < stages.length ? "Next" : "Finish"}
              </button>
            </section>
          ) : (
            <section
              className="drivers-ed-card drivers-ed-question"
              ref={card}
              tabIndex={0}
              aria-label="Question"
              aria-describedby="drivers-ed-statement drivers-ed-keyboard"
            >
              <div>
                <p id="drivers-ed-statement">{stage.statement}</p>
                <p className="drivers-ed-keyboard" id="drivers-ed-keyboard">
                  Use the arrow keys or choose an answer button.
                </p>
              </div>
            </section>
          )}
          {answerControls.map(({ category, key }) => (
            <button
              key={category}
              type="button"
              data-category={category}
              aria-keyshortcuts={key}
              disabled={answer !== undefined}
              onClick={() => commitAnswer(category)}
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
