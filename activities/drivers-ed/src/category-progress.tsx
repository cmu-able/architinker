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
            ? "Some answers are not saved. These results include them. Keep this tab open and retry saving before you leave."
            : "Saving progress… These results include answers still being saved."}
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
          successful, even when a justifiable answer uses a different category.
          Session results use your first answer to each question in this
          session, including questions you stopped before later context
          appeared.
        </p>
        <p>
          Overall results use your first answer to each distinct example across
          sessions. Later stages and repeat attempts do not change this rate. A
          substantially revised question counts as a new example. Answers to
          changed or unavailable questions stay saved but may no longer count.
        </p>
        <p>
          Questions appear under their accepted opening categories, as in
          focused practice. A question with several accepted categories counts
          in each, so the counts can overlap. “Not practiced” means there are no
          examples to count; 0% means you tried examples without a successful
          answer.
        </p>
        <p>
          Green means above 80%, yellow means 50 to 80%, and red means below
          50%, using the displayed percentage. These rates describe your
          answers; concept mastery also considers performance over time.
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
