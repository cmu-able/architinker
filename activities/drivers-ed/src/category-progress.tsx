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
      <p>
        Opening responses only. Correct and justifiable answers count as
        successful. Overall shows first responses on distinct examples.
      </p>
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
        <summary>How these statistics are counted</summary>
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
  return (
    <section className="drivers-ed-category-evidence" aria-label={label}>
      <h5>{label === "Overall first responses" ? "Overall" : label}</h5>
      {performance.successRate === null ? (
        <p>Not practiced</p>
      ) : (
        <>
          <p className="drivers-ed-category-rate">
            {Math.round(performance.successRate * 100)}% successful
          </p>
          <p>
            {performance.distinctExamples} distinct example
            {performance.distinctExamples === 1 ? "" : "s"}
          </p>
          <p>
            {performance.correct} correct · {performance.defensible} justifiable
            · {performance.incorrect} incorrect
          </p>
        </>
      )}
    </section>
  );
}
