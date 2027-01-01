import { useEffect, useRef, useState } from "react";
import {
  matchesPracticeFocus,
  type ClassificationQuestion,
} from "./domain/classification.ts";
import type {
  QualityGuideContent,
  QualityGuideEntry,
} from "./quality-guide-model.ts";
import "./quality-guide.css";

type GuideProps = {
  content: QualityGuideContent;
  questions: readonly ClassificationQuestion[];
  selectedId?: string | undefined;
  navigation:
    | {
        kind: "links";
        href: (id: string | undefined) => string;
      }
    | { kind: "local"; select: (id: string | undefined) => void };
  onPractice?: (id: string) => void;
};

export function QualityAttributeGuide({
  content,
  questions,
  selectedId,
  navigation,
  onPractice,
}: GuideProps) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState("families");
  const [comparison, setComparison] = useState<string>();
  const heading = useRef<HTMLHeadingElement>(null);
  const entries = new Map(content.entries.map((entry) => [entry.id, entry]));
  const selected = selectedId ? entries.get(selectedId) : undefined;
  const parent = selected?.parent ? entries.get(selected.parent) : undefined;
  const compared = comparison ? entries.get(comparison) : undefined;
  const children = selected
    ? content.entries.filter((entry) => entry.parent === selected.id)
    : [];
  const query = search.trim().toLocaleLowerCase();
  const filtered = content.entries.filter((entry) =>
    `${entry.name} ${entry.id} ${entry.definition}`
      .toLocaleLowerCase()
      .includes(query),
  );
  const browsingAll = query !== "" || view === "alphabetical";
  const topics = browsingAll
    ? [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    : content.entries.filter((entry) => !entry.parent);

  useEffect(() => {
    setComparison(undefined);
    heading.current?.focus();
  }, [selectedId]);

  function ancestors(entry: QualityGuideEntry): QualityGuideEntry[] {
    const ancestor = entry.parent ? entries.get(entry.parent) : undefined;
    return ancestor ? [...ancestors(ancestor), ancestor] : [];
  }

  function navigationControl(
    id: string | undefined,
    label: string,
    className?: string,
    compactLabel?: string,
  ) {
    return navigation.kind === "links" ? (
      <a
        href={navigation.href(id)}
        className={className}
        aria-label={compactLabel ? label : undefined}
      >
        {compactLabel ?? label}
      </a>
    ) : (
      <button
        type="button"
        className={className}
        onClick={() => navigation.select(id)}
        aria-label={compactLabel ? label : undefined}
      >
        {compactLabel ?? label}
      </button>
    );
  }

  function topicList(items: readonly QualityGuideEntry[], label: string) {
    return (
      <nav aria-label={label}>
        <h2>
          {label === "Subtopics"
            ? "Subtopics"
            : browsingAll
              ? "Matching qualities"
              : "Quality families"}
        </h2>
        <ul className="quality-guide-topics">
          {items.map((entry) => (
            <li key={entry.id}>
              {navigationControl(entry.id, entry.name, "quality-guide-topic")}
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  function breadcrumbTrail() {
    return (
      <nav
        className="quality-guide-breadcrumbs"
        aria-label="Quality breadcrumbs"
      >
        <ol>
          <li>{navigationControl(undefined, "Quality guide")}</li>
          {selected &&
            ancestors(selected).map((entry) => (
              <li key={entry.id}>
                <span aria-hidden="true">/</span>
                {navigationControl(entry.id, entry.name)}
              </li>
            ))}
          <li>
            <span aria-hidden="true">/</span>
            <span aria-current="page">
              {selected?.name ?? "Entry unavailable"}
            </span>
          </li>
        </ol>
      </nav>
    );
  }

  const practiceCount = selected
    ? questions.filter((question) =>
        matchesPracticeFocus(question, `qa-subtype:${selected.id}`),
      ).length
    : 0;
  const lesson = selected?.lesson;

  return (
    <section className="quality-guide" aria-label="Quality attribute reference">
      <div
        className="quality-guide-content"
        role="region"
        aria-label="Quality guide content"
      >
        {selectedId && (
          <div className="quality-guide-desktop-navigation">
            {breadcrumbTrail()}
            {navigationControl(
              parent?.id,
              parent ? `Back to ${parent.name}` : "Back to quality guide",
              "quality-guide-back",
            )}
          </div>
        )}
        <header>
          <h1 ref={heading} tabIndex={-1}>
            {selected?.name ??
              (selectedId ? "Entry unavailable" : "Quality attribute guide")}
          </h1>
          {!selectedId && (
            <p>
              Explore a quality family, follow its subtopics, or search for a
              specific concern.
            </p>
          )}
        </header>
        {selected ? (
          <article
            className="quality-guide-entry"
            aria-label="Selected quality"
          >
            <p>{selected.definition}</p>
            {selected.context && (
              <p className="quality-guide-note">{selected.context}</p>
            )}
            {children.length > 0 && topicList(children, "Subtopics")}
            {lesson ? (
              <>
                <h2>You might hear</h2>
                <blockquote>{lesson.stakeholder}</blockquote>
                <h2>A quality requirement</h2>
                <p>{lesson.requirement}</p>
                <h2>Common confusions</h2>
                <p>{lesson.distinction}</p>
                <h2>Ask stakeholders</h2>
                <ul>
                  {lesson.questions.map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ul>
                <h2>A measurable scenario</h2>
                <dl className="quality-scenario">
                  {Object.entries(lesson.scenario).map(([name, value]) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <h2>Architectural relevance</h2>
                <p>{lesson.architecture}</p>
                <h2>Candidate tactics and tradeoffs</h2>
                <p>{lesson.tradeoff}</p>
              </>
            ) : (
              <p className="quality-guide-note">
                This topic currently has a short definition. Explore related
                topics for examples and comparisons.
              </p>
            )}
            {selected.related.length > 0 && (
              <section aria-label="Related qualities">
                <h2>Compare with…</h2>
                <div className="quality-guide-related">
                  {selected.related.map((id) => {
                    const related = entries.get(id);
                    return related ? (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setComparison(id)}
                      >
                        Compare with {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
                {compared && (
                  <aside className="quality-guide-note" aria-label="Comparison">
                    <h3>{compared.name}</h3>
                    <p>{compared.definition}</p>
                    <p>{compared.lesson?.distinction ?? compared.context}</p>
                    {navigationControl(
                      compared.id,
                      `Open ${compared.name} entry`,
                      "quality-guide-topic",
                    )}
                  </aside>
                )}
              </section>
            )}
            {onPractice && (
              <section aria-label="Examples and practice">
                <h2>Examples and practice</h2>
                {practiceCount > 0 ? (
                  <>
                    <p role="status" aria-label="Practice availability">
                      {practiceCount} practice{" "}
                      {practiceCount === 1 ? "question" : "questions"}{" "}
                      available. Related topics have separate practice
                      questions.
                    </p>
                    <button
                      type="button"
                      onClick={() => onPractice(selected.id)}
                    >
                      Practise {selected.name}
                    </button>
                    <details>
                      <summary>Worked examples</summary>
                      {questions
                        .filter((question) =>
                          matchesPracticeFocus(
                            question,
                            `qa-subtype:${selected.id}`,
                          ),
                        )
                        .slice(0, 3)
                        .map((question, index) => (
                          <section key={question.id}>
                            <h3>Example {index + 1}</h3>
                            <p>{question.stages[0].statement}</p>
                            <p>{question.stages[0].feedback.QA.rationale}</p>
                            <p>{question.stages[0].takeaway}</p>
                          </section>
                        ))}
                    </details>
                  </>
                ) : (
                  <p role="status" aria-label="Practice availability">
                    There are no focused questions for this topic yet. You may
                    encounter it in mixed practice or as a scenario unfolds.
                  </p>
                )}
              </section>
            )}
          </article>
        ) : selectedId ? (
          <p>
            This entry could not be found. Return to the quality guide to browse
            or search.
          </p>
        ) : (
          <>
            <div className="quality-guide-find">
              <label htmlFor="quality-search">Find a quality</label>
              <input
                id="quality-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Name, term, or definition"
              />
              <label htmlFor="quality-view">Browse as</label>
              <select
                id="quality-view"
                value={view}
                onChange={(event) => setView(event.target.value)}
              >
                <option value="families">Quality families</option>
                <option value="alphabetical">Alphabetical glossary</option>
              </select>
            </div>
            {browsingAll && (
              <p role="status">
                {filtered.length} matching{" "}
                {filtered.length === 1 ? "entry" : "entries"}
              </p>
            )}
            {topicList(topics, "Quality topics")}
            <details className="quality-guide-note">
              <summary>About this guide</summary>
              <p>
                This guide draws on ISO/IEC 25010:2023, Software Architecture in
                Practice, and NIST AI guidance. Topics are grouped for browsing;
                the groups do not reproduce any one standard or model.
              </p>
              <p>
                A vague quality concern is still a quality concern. Classifying
                a requirement as QA does not establish its architectural
                significance: ask whether satisfying it influences consequential
                system decisions.
              </p>
              <p>
                Choose the most specific concern the statement supports. A
                concern can belong to several families. Each topic’s practice
                questions cover that concern; they do not include all its
                subtopics.
              </p>
              <ul>
                {content.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.name}
                    </a>
                  </li>
                ))}
              </ul>
              <p>
                The scenarios are teaching examples. Agree measurable targets
                with stakeholders for your own system.
              </p>
            </details>
          </>
        )}
      </div>
      {selectedId && (
        <nav
          className="quality-guide-mobile-navigation"
          aria-label="Quality navigation"
        >
          {navigationControl(
            parent?.id,
            parent ? `Back to ${parent.name}` : "Back to quality guide",
            undefined,
            "←",
          )}
          <details
            key={selectedId}
            onKeyDown={(event) => {
              if (event.key === "Escape" && event.currentTarget.open) {
                event.preventDefault();
                event.stopPropagation();
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}
          >
            <summary
              role="button"
              aria-label="Browse quality hierarchy"
              title="Browse quality hierarchy"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 5v6M5 11h14M5 11v6M12 11v6M19 11v6" />
                <circle cx="12" cy="4" r="2" />
                <circle cx="5" cy="19" r="2" />
                <circle cx="12" cy="19" r="2" />
                <circle cx="19" cy="19" r="2" />
              </svg>
            </summary>
            <div className="quality-guide-location-panel">
              {breadcrumbTrail()}
            </div>
          </details>
        </nav>
      )}
    </section>
  );
}

export function QualityGuideDialog({
  onClose,
  ...props
}: Omit<GuideProps, "navigation" | "onPractice"> & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selectedId, setSelectedId] = useState(props.selectedId);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="quality-guide-dialog"
      aria-label="Quality attribute guide"
      onCancel={onClose}
    >
      <div className="quality-guide-dialog-header">
        <h2>Quality guide</h2>
        <button
          className="dialog-close"
          type="button"
          aria-label="Close quality guide"
          title="Close quality guide"
          onClick={onClose}
          autoFocus
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="quality-guide-dialog-content">
        <QualityAttributeGuide
          {...props}
          selectedId={selectedId}
          navigation={{ kind: "local", select: setSelectedId }}
        />
      </div>
    </dialog>
  );
}
