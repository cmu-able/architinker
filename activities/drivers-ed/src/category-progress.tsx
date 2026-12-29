import {
  categoryLabels,
  type ClassificationQuestion,
} from "./domain/classification.ts";
import {
  summarizeCategoryProgress,
  type CategoryPerformance,
} from "./domain/category-progress.ts";
import type { LearningAttempt } from "./domain/learning-engine.ts";

export function CategoryProgress({
  questions,
  attempts,
  sessionId,
  saveStatus,
}: {
  questions: readonly ClassificationQuestion[];
  attempts: readonly LearningAttempt[];
  sessionId: string;
  saveStatus: "saving" | "saved" | "failed";
}) {
  const rows = summarizeCategoryProgress(questions, attempts, {
    sessionId,
    now: Date.now,
  });
  return (
    <section
      className="drivers-ed-category-progress"
      aria-label="Progress by category"
    >
      <h3>Progress by category</h3>
      {saveStatus !== "saved" && (
        <p>
          {saveStatus === "failed"
            ? "Some answers are not saved. These results include answers held in this tab; retry saving before leaving."
            : "Saving your progress. These results include answers held in this tab."}
        </p>
      )}
      <div className="drivers-ed-category-grid">
        {rows.map(({ category, session, overall }) => (
          <article
            className="drivers-ed-category"
            key={category}
            aria-label={`${categoryLabels[category]} progress`}
          >
            <h4>{categoryLabels[category]}</h4>
            <div className="drivers-ed-category-comparison">
              <CategoryEvidence label="This session" performance={session} />
              <CategoryEvidence
                label="Overall first responses"
                performance={overall}
              />
            </div>
          </article>
        ))}
      </div>
      <details className="drivers-ed-category-method">
        <summary>Counts &amp; how these are calculated</summary>
        <div className="drivers-ed-category-counts">
          {rows.map(({ category, session, overall }) => (
            <section
              key={category}
              aria-label={`${categoryLabels[category]} counts`}
            >
              <h4>{categoryLabels[category]}</h4>
              <CategoryCounts label="This session" performance={session} />
              <CategoryCounts label="Overall" performance={overall} />
            </section>
          ))}
        </div>
        <p>
          Opening responses only. Correct and justifiable answers count as
          successful. Overall shows first responses on distinct examples.
        </p>
        <p>
          Categories follow the accepted labels on each question’s opening
          stage, just like focused practice. Questions with several accepted
          labels appear in each applicable category, so category counts can
          overlap.
        </p>
        <p>
          This session uses your first opening response to each question in this
          session, including questions stopped before later context. Overall
          uses the first response to each distinct compatible question and
          evidence version across sessions. Later contextual stages and repeat
          attempts do not add distinct examples or improve the overall
          first-response rate.
        </p>
        <p>
          A justifiable answer is successful within the question’s category even
          when the answer uses another label. No examples means “Not practiced,”
          rather than a zero score. Historical answers remain stored when
          changed or unavailable question metadata makes them ineligible here.
        </p>
        <p>
          Green: above 80%. Yellow: 50–80%. Red: below 50%. Colors follow the
          displayed percentage. These descriptive rates are separate from
          concept mastery.
        </p>
      </details>
    </section>
  );
}

function CategoryEvidence({
  label,
  performance,
}: {
  label: "This session" | "Overall first responses";
  performance: CategoryPerformance;
}) {
  const percentage =
    performance.successRate === null
      ? null
      : Math.round(performance.successRate * 100);
  const band =
    percentage === null
      ? "unpracticed"
      : percentage > 80
        ? "high"
        : percentage >= 50
          ? "middle"
          : "low";
  return (
    <section
      className="drivers-ed-category-evidence"
      aria-label={label}
      data-period={label === "This session" ? "session" : "overall"}
      data-band={band}
    >
      <span className="drivers-ed-category-period">
        {label === "This session" ? "Session" : "Overall"}
      </span>
      <div
        className="drivers-ed-category-track"
        role={percentage === null ? undefined : "meter"}
        aria-label={percentage === null ? undefined : "Success rate"}
        aria-valuemin={percentage === null ? undefined : 0}
        aria-valuemax={percentage === null ? undefined : 100}
        aria-valuenow={percentage ?? undefined}
        aria-valuetext={
          percentage === null ? undefined : `${percentage}% successful`
        }
      >
        {percentage !== null && (
          <div
            className="drivers-ed-category-fill"
            style={{ width: `${percentage}%` }}
          />
        )}
      </div>
      <span className="drivers-ed-category-rate">
        {percentage === null ? "Not practiced" : `${percentage}%`}
      </span>
    </section>
  );
}

function CategoryCounts({
  label,
  performance,
}: {
  label: string;
  performance: CategoryPerformance;
}) {
  return (
    <p>
      {label}:{" "}
      {performance.successRate === null ? (
        "Not practiced"
      ) : (
        <>
          {performance.distinctExamples} distinct example
          {performance.distinctExamples === 1 ? "" : "s"}
          {" · "}
          {performance.correct} correct · {performance.defensible} justifiable
          {" · "}
          {performance.incorrect} incorrect
        </>
      )}
    </p>
  );
}
