import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  categoryLabels,
  classificationOutcome,
  type Category,
  type ClassificationStage,
} from "./domain/classification.ts";
import "./development-view.css";

const answerControls = [
  { category: "BC", key: "ArrowUp", direction: "up" },
  { category: "FR", key: "ArrowLeft", direction: "left" },
  { category: "QA", key: "ArrowRight", direction: "right" },
  { category: "TC", key: "ArrowDown", direction: "down" },
] as const;

const minimumSwipeDistance = 48;
const minimumAxisRatio = 1.5;

type SwipeStart = Pick<
  PointerEvent<HTMLElement>,
  "pointerId" | "clientX" | "clientY"
>;

function swipeCategory(start: SwipeStart, end: PointerEvent<HTMLElement>) {
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  const horizontal = Math.abs(dx);
  const vertical = Math.abs(dy);

  let direction: (typeof answerControls)[number]["direction"];
  if (
    horizontal >= minimumSwipeDistance &&
    horizontal >= vertical * minimumAxisRatio
  ) {
    direction = dx > 0 ? "right" : "left";
  } else if (
    vertical >= minimumSwipeDistance &&
    vertical >= horizontal * minimumAxisRatio
  ) {
    direction = dy > 0 ? "down" : "up";
  } else {
    return;
  }
  return answerControls.find((control) => control.direction === direction)
    ?.category;
}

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
  const outcome =
    stage && answer ? classificationOutcome(stage, answer) : undefined;
  const card = useRef<HTMLElement>(null);
  const swipeStart = useRef<SwipeStart>(null);
  const [swipePreview, setSwipePreview] = useState<Category>();

  useEffect(() => {
    if (answer || index > 0) card.current?.focus();
  }, [answer, index]);

  function clearSwipe() {
    if (!swipeStart.current) return;

    swipeStart.current = null;
    setSwipePreview(undefined);
    card.current?.removeAttribute("data-dragging");
    card.current?.style.removeProperty("--swipe-x");
    card.current?.style.removeProperty("--swipe-y");
  }

  function commitAnswer(category: Category) {
    clearSwipe();
    setAttempt((current) =>
      current.index === index && !current.answer
        ? { index, answer: category }
        : current,
    );
  }

  function startSwipe(event: PointerEvent<HTMLElement>) {
    const { pointerId, clientX, clientY } = event;
    if (!event.isPrimary || event.button !== 0 || swipeStart.current) return;

    event.currentTarget.setPointerCapture(pointerId);
    event.currentTarget.dataset.dragging = "true";
    swipeStart.current = { pointerId, clientX, clientY };
  }

  function previewSwipe(event: PointerEvent<HTMLElement>) {
    const start = swipeStart.current;
    if (start?.pointerId !== event.pointerId) return;

    const { style } = event.currentTarget;
    style.setProperty("--swipe-x", `${event.clientX - start.clientX}px`);
    style.setProperty("--swipe-y", `${event.clientY - start.clientY}px`);
    setSwipePreview(swipeCategory(start, event));
  }

  function finishSwipe(event: PointerEvent<HTMLElement>) {
    const start = swipeStart.current;
    if (start?.pointerId !== event.pointerId) return;

    const category = swipeCategory(start, event);
    if (category) commitAnswer(category);
    else clearSwipe();
  }

  function cancelSwipe(event: PointerEvent<HTMLElement>) {
    if (swipeStart.current?.pointerId === event.pointerId) clearSwipe();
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
    <div
      className={
        stages.length ? "drivers-ed drivers-ed--playable" : "drivers-ed"
      }
    >
      <h1>Driver’s Ed</h1>
      <p className="drivers-ed-intro">
        Practice classifying candidate architectural drivers and requirements.
      </p>
      <p className="drivers-ed-note" role="note">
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
              className="drivers-ed-card drivers-ed-feedback"
              ref={card}
              tabIndex={-1}
              aria-labelledby="drivers-ed-feedback"
              aria-describedby="drivers-ed-outcome drivers-ed-accepted drivers-ed-rationale drivers-ed-takeaway"
              aria-keyshortcuts="Enter"
              onKeyDown={handleFeedbackKey}
            >
              <div className="drivers-ed-feedback-header">
                <h2 id="drivers-ed-feedback">Feedback</h2>
                <p id="drivers-ed-outcome" data-outcome={outcome}>
                  {outcome}
                </p>
              </div>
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
              <p className="drivers-ed-takeaway" id="drivers-ed-takeaway">
                {stage.takeaway}
              </p>
              <button
                className="drivers-ed-advance"
                type="button"
                onClick={advance}
              >
                {index + 1 < stages.length ? "Next" : "Finish"}
              </button>
            </section>
          ) : (
            <section
              className="drivers-ed-card drivers-ed-question"
              ref={card}
              tabIndex={0}
              aria-label="Question"
              aria-describedby="drivers-ed-statement drivers-ed-input"
              onPointerDown={startSwipe}
              onPointerMove={previewSwipe}
              onPointerUp={finishSwipe}
              onPointerCancel={cancelSwipe}
              onLostPointerCapture={cancelSwipe}
            >
              <div>
                <p id="drivers-ed-statement">{stage.statement}</p>
                <p
                  className="drivers-ed-input"
                  id="drivers-ed-input"
                  role="status"
                >
                  {swipePreview
                    ? `Release to select ${categoryLabels[swipePreview]}.`
                    : "Swipe the card, use the arrow keys, or choose an answer button."}
                </p>
              </div>
            </section>
          )}
          {answerControls.map(({ category, key }) => (
            <button
              key={category}
              type="button"
              data-category={category}
              data-swipe-preview={
                swipePreview === category ? "true" : undefined
              }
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
          className="drivers-ed-card drivers-ed-complete"
          ref={card}
          tabIndex={-1}
          aria-labelledby="drivers-ed-complete"
        >
          <h2 id="drivers-ed-complete">Practice complete</h2>
          <p>You classified {stages.length} practice questions.</p>
        </section>
      )}
    </div>
  );
}
