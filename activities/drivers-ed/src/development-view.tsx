import { pilotLearningConfiguration } from "../../../content/drivers-ed/learning.ts";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  categoryLabels,
  classificationOutcome,
  matchesPracticeFocus,
  openingQualitySubtypes,
  shufflePracticeQuestions,
  type Category,
  type ClassificationQuestion,
} from "./domain/classification.ts";
import {
  loadAttempts,
  currentLearningAttempts,
  resumeSession,
  progressWritesDisabled,
  resetProgress,
  saveSession,
  type SavedSession,
  type SavedAttempt,
} from "./persistence/progress-store.ts";
import {
  learningAlgorithmVersion,
  lastAnsweredQuestionId,
  recommendQuestion,
} from "./domain/learning-engine.ts";
import { CategoryProgress } from "./category-progress.tsx";
import { LearningOverview } from "./progress-overview.tsx";
import "./development-view.css";
import { QualityGuideDialog } from "./quality-guide.tsx";
import type { QualityGuideContent } from "./quality-guide-model.ts";

function freshLearning(): NonNullable<SavedSession["learning"]> {
  return {
    algorithmVersion: learningAlgorithmVersion,
    configurationVersion: pilotLearningConfiguration.version,
    seed: crypto.getRandomValues(new Uint32Array(1))[0] ?? 0,
    recommendations: {},
  };
}

const answerControls = [
  { category: "BC", key: "ArrowUp", direction: "up" },
  { category: "FR", key: "ArrowLeft", direction: "left" },
  { category: "QA", key: "ArrowRight", direction: "right" },
  { category: "TC", key: "ArrowDown", direction: "down" },
] as const;

const minimumSwipeDistance = 48;
const minimumAxisRatio = 1.5;
const sessionLengths = [
  { name: "Quick", count: 5 },
  { name: "Standard", count: 10 },
  { name: "Extended", count: 20 },
  { name: "Continuous", count: Infinity },
] as const;
const extensionSize = 5;
const practiceModes = [
  { id: "mixed", name: "Mixed practice" },
  { id: "focused", name: "Focused practice" },
  { id: "guided", name: "Guided practice" },
  { id: "adaptive-preview", name: "Adaptive practice" },
] as const;

type SwipeStart = Pick<
  PointerEvent<HTMLElement>,
  "pointerId" | "clientX" | "clientY"
>;

type PracticeState = { index: number; stageIndex: number } & (
  | { phase: "question" }
  | { phase: "feedback"; answer: Category }
  | { phase: "complete" }
);

type PracticeMode = (typeof practiceModes)[number]["id"];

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

function focusLabel(id: string) {
  return id.charAt(0).toUpperCase() + id.slice(1).replaceAll("-", " ");
}

type PracticeProps = {
  questions?: readonly ClassificationQuestion[];
  guide?: readonly { readonly id: string; readonly definition: string }[];
  bankVersion?: string;
  onUpdateSafetyChange?: (safe: boolean) => void;
  reference?: QualityGuideContent;
  qualityGuideIconSrc?: string;
  initialQualityFocus?: string;
};

export function DriversEdDevelopmentView(props: PracticeProps) {
  const [requestedQuality] = useState(props.initialQualityFocus);
  const requestedFocus =
    requestedQuality &&
    (props.questions ?? []).some((question) =>
      matchesPracticeFocus(question, `qa-subtype:${requestedQuality}`),
    )
      ? requestedQuality
      : undefined;
  const [generation, setGeneration] = useState(0);
  const [loaded, setLoaded] = useState<{
    session: SavedSession | null;
    sessionUnavailable: boolean;
    historyUnavailable: boolean;
    attempts: readonly SavedAttempt[];
  }>();
  useEffect(() => {
    let active = true;
    Promise.allSettled([resumeSession(), loadAttempts()]).then(
      ([session, attempts]) => {
        if (active)
          setLoaded({
            session: session.status === "fulfilled" ? session.value : null,
            attempts:
              attempts.status === "fulfilled"
                ? attempts.value
                : currentLearningAttempts(),
            sessionUnavailable: session.status === "rejected",
            historyUnavailable: attempts.status === "rejected",
          });
      },
    );
    return () => {
      active = false;
    };
  }, []);
  if (!loaded) return <p role="status">Loading progress…</p>;
  return (
    <PracticeView
      {...props}
      {...(requestedFocus ? { initialQualityFocus: requestedFocus } : {})}
      key={generation}
      focusAfterReset={generation > 0}
      onReset={async (onBlocked) => {
        await resetProgress(onBlocked);
        setLoaded({
          session: null,
          attempts: [],
          sessionUnavailable: false,
          historyUnavailable: false,
        });
        setGeneration((value) => value + 1);
      }}
      initial={
        requestedFocus &&
        (loaded.session?.mode !== "focused" ||
          loaded.session?.focus !== `qa-subtype:${requestedFocus}`)
          ? null
          : loaded.session
      }
      initialAttempts={loaded.attempts}
      storageUnavailable={loaded.sessionUnavailable || progressWritesDisabled()}
      initialHistoryUnavailable={loaded.historyUnavailable}
    />
  );
}

function PracticeView({
  questions = [],
  guide: currentGuide = [],
  bankVersion: currentBankVersion = "development",
  initial,
  initialAttempts,
  initialHistoryUnavailable,
  storageUnavailable,
  onReset,
  focusAfterReset,
  onUpdateSafetyChange,
  reference,
  qualityGuideIconSrc,
  initialQualityFocus,
}: PracticeProps & {
  initial: SavedSession | null;
  initialAttempts: readonly SavedAttempt[];
  initialHistoryUnavailable: boolean;
  storageUnavailable: boolean;
  onReset: (onBlocked: () => void) => Promise<void>;
  focusAfterReset: boolean;
}) {
  const pinned = initial?.sessionLength != null ? initial : null;
  const requestedFocus =
    initialQualityFocus &&
    questions.some((question) =>
      matchesPracticeFocus(question, `qa-subtype:${initialQualityFocus}`),
    )
      ? `qa-subtype:${initialQualityFocus}`
      : "";
  const [referenceSelection, setReferenceSelection] = useState<string | null>(
    null,
  );
  const referenceTrigger = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (referenceSelection === null) referenceTrigger.current?.focus();
  }, [referenceSelection]);
  const [guide, setGuide] = useState(pinned?.guide ?? currentGuide);
  const [history, setHistory] = useState(initialAttempts);
  const [historyStatus, setHistoryStatus] = useState<
    "available" | "unavailable" | "loading"
  >(initialHistoryUnavailable ? "unavailable" : "available");
  const [learning, setLearning] = useState(
    () => initial?.learning ?? freshLearning(),
  );
  const [bankVersion, setBankVersion] = useState(
    pinned?.bankVersion ?? currentBankVersion,
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetBlocked, setResetBlocked] = useState(false);
  const [resetError, setResetError] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [sessionId, setSessionId] = useState(
    () => initial?.sessionId ?? crypto.randomUUID(),
  );
  const [bankOrder, setBankOrder] = useState<readonly ClassificationQuestion[]>(
    pinned?.bankOrder ?? questions,
  );
  const [focus, setFocus] = useState(
    pinned?.focus ??
      (initial?.focus &&
      questions.some((question) =>
        matchesPracticeFocus(question, initial.focus),
      )
        ? initial.focus
        : requestedFocus),
  );
  const [mode, setMode] = useState<PracticeMode>(
    !pinned && initial?.mode === "guided" && currentGuide.length === 0
      ? "mixed"
      : (initial?.mode ?? (requestedFocus ? "focused" : "mixed")),
  );
  const [guidedIndex, setGuidedIndex] = useState(
    pinned?.guidedIndex ??
      Math.max(
        0,
        currentGuide.findIndex(
          ({ id }) => id === initial?.guide[initial.guidedIndex]?.id,
        ),
      ),
  );
  const guided = mode === "guided" ? guide[guidedIndex] : undefined;
  const nextGuided = guide[guidedIndex + 1];
  const [requestedLength, setRequestedLength] = useState<number>(
    initial ? (initial.requestedLength ?? Infinity) : sessionLengths[0].count,
  );
  const concepts = [
    ...new Set(questions.flatMap((question) => question.concepts)),
  ].sort();
  const qaSubtypes = [
    ...new Set(questions.flatMap(openingQualitySubtypes)),
  ].sort();
  const practiceFocus = guided
    ? `concept:${guided.id}`
    : mode === "focused"
      ? focus
      : "";
  const practiceOrder = practiceFocus
    ? bankOrder.filter((question) =>
        matchesPracticeFocus(question, practiceFocus),
      )
    : bankOrder;
  const startCount = Math.min(requestedLength, practiceOrder.length);
  const [sessionLength, setSessionLength] = useState<number | undefined>(
    initial?.sessionLength ?? undefined,
  );
  const practiceLength = sessionLength ?? 0;
  const [practice, setPractice] = useState<PracticeState>(
    initial?.practice ?? {
      phase: "question",
      index: 0,
      stageIndex: 0,
    },
  );
  const snapshot = useMemo<SavedSession>(
    () => ({
      format: 1,
      sessionId,
      bankVersion,
      learning,
      bankOrder: [...bankOrder],
      guide: [...guide],
      focus,
      mode,
      guidedIndex,
      // Session choices are limited to these three finite lengths.
      requestedLength: Number.isFinite(requestedLength)
        ? (requestedLength as 5 | 10 | 20)
        : null,
      sessionLength: sessionLength ?? null,
      practice,
    }),
    [
      bankOrder,
      bankVersion,
      learning,
      focus,
      guide,
      guidedIndex,
      mode,
      practice,
      requestedLength,
      sessionId,
      sessionLength,
    ],
  );
  const [saveResult, setSaveResult] = useState<{
    snapshot: SavedSession;
    status: "saved" | "failed";
  }>();
  const saveStatus = storageUnavailable
    ? "failed"
    : saveResult?.snapshot === snapshot
      ? saveResult.status
      : "saving";
  useEffect(() => {
    let active = true;
    saveSession(snapshot).then(
      () => {
        if (active) {
          setHistory(currentLearningAttempts());
          setSaveResult({ snapshot, status: "saved" });
        }
      },
      () => {
        if (active) {
          setHistory(currentLearningAttempts());
          setSaveResult({ snapshot, status: "failed" });
        }
      },
    );
    return () => {
      active = false;
    };
  }, [snapshot, storageUnavailable]);
  const { phase, index, stageIndex } = practice;
  const extensionCount = Math.min(extensionSize, practiceOrder.length - index);
  const answer = phase === "feedback" ? practice.answer : undefined;
  const question =
    phase !== "complete" && index < practiceLength
      ? practiceOrder[index]
      : undefined;
  const stage = question?.stages[stageIndex];
  const qualityLabels = stage?.accepted.includes("QA")
    ? (question?.qa_subtypes ?? [])
    : [];
  const hasNextStage =
    question !== undefined && stageIndex + 1 < question.stages.length;
  const hasNextQuestion = index + 1 < practiceLength;
  const outcome =
    stage && answer ? classificationOutcome(stage, answer) : undefined;
  const assumption =
    stage && answer
      ? (stage.assumption_explanations?.[answer] ??
        stage.assumption_explanations?.[stage.accepted[0]])
      : undefined;
  const card = useRef<HTMLElement>(null);
  const previousSessionLength = useRef<number>(undefined);
  const swipeStart = useRef<SwipeStart>(null);
  const [swipePreview, setSwipePreview] = useState<Category>();
  const statementContent = useRef<HTMLDivElement>(null);
  const [questionScrollable, setQuestionScrollable] = useState(false);
  const [cardTurns, setCardTurns] = useState(
    initial?.practice.phase === "feedback" ? 1 : 0,
  );
  const showAnswer = answer !== undefined && Math.abs(cardTurns % 2) === 1;
  const flipSurface = useRef<HTMLDivElement>(null);
  const reviewSwipeStart = useRef<SwipeStart>(null);
  const helpDialog = useRef<HTMLDialogElement>(null);
  const helpTrigger = useRef<HTMLButtonElement>(null);
  const progressDialog = useRef<HTMLDialogElement>(null);
  const progressTrigger = useRef<HTMLButtonElement>(null);
  const [progressOpen, setProgressOpen] = useState(false);

  useEffect(() => {
    const content = statementContent.current;
    const face = content?.parentElement;
    if (!content || !face) return;
    const update = () =>
      setQuestionScrollable(face.scrollHeight > face.clientHeight + 1);
    const observer = new ResizeObserver(update);
    observer.observe(content);
    observer.observe(face);
    update();
    return () => observer.disconnect();
  }, [stage, answer]);

  useEffect(() => {
    if (progressOpen) progressDialog.current?.showModal();
  }, [progressOpen]);

  useEffect(() => {
    if (
      sessionLength !== undefined ||
      previousSessionLength.current !== undefined ||
      focusAfterReset
    )
      card.current?.focus();
    previousSessionLength.current = sessionLength;
  }, [phase, index, stageIndex, sessionLength, focusAfterReset, cardTurns]);

  useEffect(() => {
    onUpdateSafetyChange?.(
      (sessionLength === undefined || phase === "complete") &&
        saveStatus === "saved",
    );
  }, [onUpdateSafetyChange, sessionLength, phase, saveStatus]);

  function clearSwipe() {
    if (!swipeStart.current) return;

    swipeStart.current = null;
    setSwipePreview(undefined);
    card.current?.removeAttribute("data-dragging");
    card.current?.style.removeProperty("--swipe-x");
    card.current?.style.removeProperty("--swipe-y");
    card.current?.style.removeProperty("--swipe-rotate-x");
    card.current?.style.removeProperty("--swipe-rotate-y");
    card.current?.style.removeProperty("--swipe-rotate-z");
  }

  function commitAnswer(category: Category) {
    clearSwipe();
    setCardTurns(category === "FR" || category === "BC" ? -1 : 1);
    setPractice((current) =>
      current.index === index &&
      current.stageIndex === stageIndex &&
      current.phase === "question"
        ? { phase: "feedback", index, stageIndex, answer: category }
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

    if (
      questionScrollable &&
      event.pointerType === "touch" &&
      Math.abs(event.clientY - start.clientY) >
        Math.abs(event.clientX - start.clientX) * minimumAxisRatio
    ) {
      clearSwipe();
      return;
    }

    const { style } = event.currentTarget;
    style.setProperty("--swipe-x", `${event.clientX - start.clientX}px`);
    style.setProperty("--swipe-y", `${event.clientY - start.clientY}px`);
    const clampTilt = (angle: number) => Math.max(-12, Math.min(12, angle));
    style.setProperty(
      "--swipe-rotate-x",
      `${clampTilt((start.clientY - event.clientY) / 24)}deg`,
    );
    style.setProperty(
      "--swipe-rotate-y",
      `${clampTilt((event.clientX - start.clientX) / 24)}deg`,
    );
    style.setProperty(
      "--swipe-rotate-z",
      `${clampTilt((event.clientX - start.clientX) / 48)}deg`,
    );
    setSwipePreview(swipeCategory(start, event));
  }

  function finishSwipe(event: PointerEvent<HTMLElement>) {
    const start = swipeStart.current;
    if (start?.pointerId !== event.pointerId) return;

    const category = swipeCategory(start, event);
    if (
      questionScrollable &&
      event.pointerType === "touch" &&
      (category === "BC" || category === "TC")
    ) {
      clearSwipe();
      return;
    }
    if (category) commitAnswer(category);
    else clearSwipe();
  }

  function cancelSwipe(event: PointerEvent<HTMLElement>) {
    if (swipeStart.current?.pointerId === event.pointerId) clearSwipe();
  }

  function clearReviewSwipe() {
    reviewSwipeStart.current = null;
    flipSurface.current?.style.removeProperty("--review-drag");
    flipSurface.current?.removeAttribute("data-reviewing");
  }

  function flipCard(direction = 1) {
    if (answer === undefined) return;
    clearReviewSwipe();
    setCardTurns((turns) => turns + direction);
  }

  function startReviewSwipe(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || reviewSwipeStart.current)
      return;
    if (
      event.target instanceof Element &&
      event.target.closest("button, a, input, select, textarea, summary")
    )
      return;
    const { pointerId, clientX, clientY } = event;
    reviewSwipeStart.current = { pointerId, clientX, clientY };
    event.currentTarget.setPointerCapture(pointerId);
  }

  function previewReviewSwipe(event: PointerEvent<HTMLElement>) {
    const start = reviewSwipeStart.current;
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    if (Math.abs(dx) < Math.abs(dy) * minimumAxisRatio) return;
    flipSurface.current?.setAttribute("data-reviewing", "true");
    flipSurface.current?.style.setProperty(
      "--review-drag",
      `${Math.max(-16, Math.min(16, dx / 8))}deg`,
    );
  }

  function finishReviewSwipe(event: PointerEvent<HTMLElement>) {
    const start = reviewSwipeStart.current;
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    clearReviewSwipe();
    if (
      Math.abs(dx) >= minimumSwipeDistance &&
      Math.abs(dx) >= Math.abs(dy) * minimumAxisRatio
    ) {
      flipCard(dx < 0 ? -1 : 1);
    }
  }

  function cancelReviewSwipe(event: PointerEvent<HTMLElement>) {
    if (reviewSwipeStart.current?.pointerId === event.pointerId)
      clearReviewSwipe();
  }

  function handleArrowKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;

    const control = answerControls.find(({ key }) => key === event.key);
    if (!control) return;

    event.preventDefault();
    if (!event.repeat) commitAnswer(control.category);
  }

  function prepareAdaptive(
    position: number,
    order = bankOrder,
    metadata = learning,
  ) {
    if (
      (position === index && stageIndex > 0) ||
      mode !== "adaptive-preview" ||
      metadata.recommendations[order[position]?.id ?? ""]
    )
      return;
    const attempts = currentLearningAttempts();
    const lastQuestionId =
      position > 0 ? order[position - 1]?.id : lastAnsweredQuestionId(attempts);
    const selected = recommendQuestion(
      order,
      attempts,
      {
        now: Date.now,
        seed: metadata.seed,
        configuration: pilotLearningConfiguration,
      },
      {
        slot: position,
        excludeIds: order.slice(0, position).map(({ id }) => id),
        ...(lastQuestionId ? { lastQuestionId } : {}),
      },
    );
    if (!selected) return;
    setBankOrder([
      ...order.slice(0, position),
      selected.question,
      ...order.slice(position).filter(({ id }) => id !== selected.question.id),
    ]);
    setLearning({
      ...metadata,
      algorithmVersion: selected.algorithmVersion,
      configurationVersion: selected.configurationVersion,
      recommendations: {
        ...metadata.recommendations,
        [selected.question.id]: selected.reason,
      },
    });
  }

  function advance(stop = false) {
    clearReviewSwipe();
    setCardTurns(0);
    if (phase === "feedback" && !hasNextStage && !stop)
      prepareAdaptive(index + 1);
    setPractice((current) => {
      if (
        current.index !== index ||
        current.stageIndex !== stageIndex ||
        current.phase !== "feedback"
      )
        return current;

      const next = hasNextStage
        ? { index, stageIndex: stageIndex + 1 }
        : { index: index + 1, stageIndex: 0 };
      return {
        ...next,
        phase:
          !stop && (hasNextStage || hasNextQuestion) ? "question" : "complete",
      };
    });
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

  function chooseAnotherSession(distinctionId = guided?.id) {
    clearReviewSwipe();
    setCardTurns(0);
    setBankVersion(currentBankVersion);
    setGuide(currentGuide);
    setGuidedIndex(
      Math.max(
        0,
        currentGuide.findIndex(({ id }) => id === distinctionId),
      ),
    );
    if (mode === "guided" && currentGuide.length === 0) setMode("mixed");
    if (
      focus &&
      !questions.some((question) => matchesPracticeFocus(question, focus))
    )
      setFocus("");
    setBankOrder(questions);
    setSessionId(crypto.randomUUID());
    setLearning(freshLearning());
    setSessionLength(undefined);
    setPractice({ phase: "question", index: 0, stageIndex: 0 });
  }

  return (
    <div className="drivers-ed">
      <h1 className="drivers-ed-title">Drivers Ed</h1>
      <div className="drivers-ed-notices">
        {saveStatus === "failed" && (
          <p
            className="drivers-ed-save-status"
            data-save-state={saveStatus}
            role="status"
            aria-label="Progress save status"
          >
            Progress could not be saved. Keep this tab open to avoid losing your
            answers.
          </p>
        )}
        {saveStatus === "failed" && !storageUnavailable && (
          <button
            type="button"
            onClick={() => {
              setSaveResult(undefined);
              saveSession(snapshot).then(
                () => setSaveResult({ snapshot, status: "saved" }),
                () => setSaveResult({ snapshot, status: "failed" }),
              );
            }}
          >
            Retry save
          </button>
        )}
        {bankOrder.length === 0 && (
          <p role="note">Practice is unavailable in this build.</p>
        )}
        {historyStatus !== "available" && (
          <aside
            className="drivers-ed-history-warning"
            aria-label="Learning history warning"
          >
            <p role="status">
              Your practice history could not be loaded. Recommendations may
              miss some of your earlier answers.
            </p>
            <button
              type="button"
              disabled={resetting || historyStatus === "loading"}
              onClick={() => {
                setHistoryStatus("loading");
                loadAttempts().then(
                  () => {
                    setHistory(currentLearningAttempts());
                    setHistoryStatus("available");
                  },
                  () => setHistoryStatus("unavailable"),
                );
              }}
            >
              {historyStatus === "loading"
                ? "Loading history…"
                : "Retry loading history"}
            </button>
          </aside>
        )}
      </div>
      {sessionLength === undefined && bankOrder.length > 0 && (
        <section
          inert={resetting}
          className="drivers-ed-card drivers-ed-session"
          aria-labelledby="drivers-ed-session-title"
          ref={card}
          tabIndex={-1}
        >
          <h2 id="drivers-ed-session-title">Choose a session</h2>
          <label htmlFor="drivers-ed-mode">Practice mode</label>
          <select
            id="drivers-ed-mode"
            value={mode}
            onChange={(event) => {
              const value = event.currentTarget.value;
              const selected = practiceModes.find(({ id }) => id === value);
              if (selected) setMode(selected.id);
            }}
          >
            {practiceModes
              .filter(({ id }) => id !== "guided" || guide.length > 0)
              .map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
          </select>
          {guided && (
            <>
              <label htmlFor="drivers-ed-distinction">Distinction</label>
              <select
                id="drivers-ed-distinction"
                value={guided.id}
                onChange={(event) =>
                  setGuidedIndex(event.currentTarget.selectedIndex)
                }
              >
                {guide.map(({ id }) => (
                  <option key={id} value={id}>
                    {focusLabel(id)}
                  </option>
                ))}
              </select>
              <p>{guided.definition}</p>
            </>
          )}
          {mode === "adaptive-preview" && (
            <p>
              Review earlier questions and try new examples, with extra practice
              on distinctions you have found difficult.
            </p>
          )}
          {mode === "focused" && (
            <>
              <label htmlFor="drivers-ed-focus">Focused practice</label>
              <select
                id="drivers-ed-focus"
                value={focus}
                onChange={(event) => setFocus(event.currentTarget.value)}
              >
                <option value="">All questions</option>
                <optgroup label="Classification">
                  {Object.entries(categoryLabels).map(([category, label]) => (
                    <option key={category} value={`classification:${category}`}>
                      {label}
                    </option>
                  ))}
                </optgroup>
                {qaSubtypes.length > 0 && (
                  <optgroup label="Quality attribute subtype">
                    {qaSubtypes.map((subtype) => (
                      <option key={subtype} value={`qa-subtype:${subtype}`}>
                        {focusLabel(subtype)}
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label="Concept">
                  {concepts.map((concept) => (
                    <option key={concept} value={`concept:${concept}`}>
                      {focusLabel(concept)}
                    </option>
                  ))}
                </optgroup>
              </select>
            </>
          )}
          {practiceOrder.length > sessionLengths[0].count && (
            <fieldset className="drivers-ed-length">
              <legend>
                Session length{" "}
                <span role="status">
                  {practiceOrder.length} questions available
                </span>
              </legend>
              <div>
                {sessionLengths.map(({ name, count }) => (
                  <label key={name}>
                    <input
                      type="radio"
                      name="drivers-ed-length"
                      checked={requestedLength === count}
                      onChange={() => setRequestedLength(count)}
                    />
                    <span>
                      {name}
                      {Number.isFinite(count) && ` · ${count}`}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {startCount === 0 && <p role="status">No matching questions.</p>}
          <button
            type="button"
            disabled={startCount === 0}
            onClick={() => {
              const order = shufflePracticeQuestions(questions, Math.random);
              const metadata = freshLearning();
              setLearning(metadata);
              setBankOrder(order);
              prepareAdaptive(0, order, metadata);
              setSessionLength(startCount);
            }}
          >
            <span aria-live="polite">
              {startCount === 0
                ? "Start practice"
                : `Start ${startCount} ${startCount === 1 ? "question" : "questions"}`}
            </span>
          </button>
          <details>
            <summary>Concept mastery and next steps</summary>
            <LearningOverview questions={bankOrder} attempts={history} />
          </details>
        </section>
      )}
      {stage && (
        <div
          inert={resetting}
          className="drivers-ed-board"
          role="group"
          aria-label="Classification"
          aria-describedby={answer ? undefined : "drivers-ed-statement"}
          onKeyDown={answer ? undefined : handleArrowKey}
        >
          <div
            className="drivers-ed-flip-card"
            key={`${question?.id ?? index}:${stageIndex}`}
          >
            <div
              className="drivers-ed-flip-inner"
              ref={flipSurface}
              style={{
                transform: `rotateY(calc(${cardTurns * 180}deg + var(--review-drag, 0deg)))`,
              }}
            >
              {answer && (
                <section
                  className="drivers-ed-card drivers-ed-feedback drivers-ed-card-face drivers-ed-card-face--answer"
                  ref={showAnswer ? card : undefined}
                  tabIndex={-1}
                  aria-hidden={!showAnswer}
                  inert={!showAnswer}
                  aria-label="Feedback"
                  aria-describedby={`drivers-ed-outcome ${outcome === "Incorrect" ? "drivers-ed-answer-categories " : ""}${qualityLabels.length > 0 ? "drivers-ed-quality " : ""}drivers-ed-rationale drivers-ed-takeaway`}
                  aria-keyshortcuts="Enter"
                  onKeyDown={handleFeedbackKey}
                  onPointerDown={startReviewSwipe}
                  onPointerMove={previewReviewSwipe}
                  onPointerUp={finishReviewSwipe}
                  onPointerCancel={cancelReviewSwipe}
                  onLostPointerCapture={cancelReviewSwipe}
                >
                  <div className="drivers-ed-feedback-header">
                    <h2 id="drivers-ed-outcome" data-outcome={outcome}>
                      {outcome === "Defensible" ? "Justifiable" : outcome}
                    </h2>
                  </div>
                  {outcome === "Incorrect" && (
                    <p
                      id="drivers-ed-answer-categories"
                      className="drivers-ed-correct-category"
                    >
                      Correct{" "}
                      {stage.accepted.length === 1 ? "category" : "categories"}:{" "}
                      {stage.accepted
                        .map((category) => categoryLabels[category])
                        .join(", ")}
                      .
                    </p>
                  )}
                  {qualityLabels.length > 0 && (
                    <dl id="drivers-ed-quality">
                      <dt>Quality focus</dt>
                      <dd>
                        {qualityLabels.map((id, position) => {
                          const entry = reference?.entries.find(
                            (item) => item.id === id,
                          );
                          return (
                            <span key={id}>
                              {position > 0 && ", "}
                              {entry ? (
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    referenceTrigger.current =
                                      event.currentTarget;
                                    setReferenceSelection(id);
                                  }}
                                >
                                  {focusLabel(id)}
                                </button>
                              ) : (
                                focusLabel(id)
                              )}
                            </span>
                          );
                        })}
                      </dd>
                    </dl>
                  )}
                  <p id="drivers-ed-rationale">
                    {stage.feedback[answer].rationale}
                    {assumption && ` ${assumption}`}
                  </p>
                  <div className="drivers-ed-takeaway" id="drivers-ed-takeaway">
                    <h3>Architect’s takeaway</h3>
                    <p>{stage.takeaway}</p>
                  </div>
                  <button
                    type="button"
                    className="drivers-ed-flip-trigger"
                    onClick={() => flipCard()}
                  >
                    <span aria-hidden="true">↻</span> View statement
                  </button>
                  <div className="drivers-ed-feedback-actions">
                    <button
                      className="drivers-ed-advance"
                      type="button"
                      onClick={() => advance()}
                    >
                      {hasNextStage
                        ? "Reveal context"
                        : hasNextQuestion
                          ? "Next"
                          : "Finish"}
                    </button>
                    {(hasNextStage || hasNextQuestion) && (
                      <button type="button" onClick={() => advance(true)}>
                        Stop session
                      </button>
                    )}
                  </div>
                  {stage.instructorReportUrl && (
                    <a
                      className="drivers-ed-report-link"
                      href={stage.instructorReportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Report a classification issue
                    </a>
                  )}
                </section>
              )}
              <section
                className="drivers-ed-card drivers-ed-question drivers-ed-card-face"
                ref={!showAnswer ? card : undefined}
                tabIndex={answer ? -1 : 0}
                aria-hidden={showAnswer}
                inert={showAnswer}
                aria-label={answer ? "Statement" : "Question"}
                aria-describedby="drivers-ed-statement drivers-ed-input"
                data-answered={answer !== undefined}
                data-scrollable={questionScrollable}
                onPointerDown={answer ? startReviewSwipe : startSwipe}
                onPointerMove={answer ? previewReviewSwipe : previewSwipe}
                onPointerUp={answer ? finishReviewSwipe : finishSwipe}
                onPointerCancel={answer ? cancelReviewSwipe : cancelSwipe}
                onLostPointerCapture={answer ? cancelReviewSwipe : cancelSwipe}
              >
                <div ref={statementContent}>
                  <div id="drivers-ed-statement">
                    {stage.additional_context && (
                      <p className="drivers-ed-context">
                        {stage.additional_context}
                      </p>
                    )}
                    <p>{stage.statement}</p>
                  </div>
                  <p
                    className="drivers-ed-input"
                    id="drivers-ed-input"
                    role="status"
                  >
                    {swipePreview
                      ? `Release to select ${categoryLabels[swipePreview]}.`
                      : ""}
                  </p>
                  {answer && (
                    <>
                      <p className="drivers-ed-chosen">
                        Your choice: {categoryLabels[answer]}
                      </p>
                      <button
                        type="button"
                        className="drivers-ed-flip-trigger"
                        onClick={() => flipCard()}
                      >
                        <span aria-hidden="true">↻</span> View answer
                      </button>
                    </>
                  )}
                </div>
              </section>
            </div>
          </div>
          {answerControls.map(({ category, key }) => (
            <button
              key={category}
              type="button"
              data-category={category}
              data-swipe-preview={
                swipePreview === category ? "true" : undefined
              }
              aria-keyshortcuts={key}
              aria-label={categoryLabels[category]}
              disabled={answer !== undefined}
              data-selected={answer === category}
              data-correct={
                outcome === "Incorrect" && stage.accepted.includes(category)
              }
              data-incorrect={outcome === "Incorrect" && answer === category}
              aria-description={
                outcome === "Incorrect"
                  ? stage.accepted.includes(category)
                    ? "Correct category"
                    : answer === category
                      ? "Your incorrect choice"
                      : undefined
                  : undefined
              }
              onClick={() => commitAnswer(category)}
            >
              <span>{categoryLabels[category]}</span>
            </button>
          ))}
        </div>
      )}
      {phase === "complete" && (
        <section
          inert={resetting}
          className="drivers-ed-card drivers-ed-complete"
          ref={card}
          tabIndex={-1}
          aria-labelledby="drivers-ed-complete"
        >
          <h2 id="drivers-ed-complete">Practice complete</h2>
          <p>
            You completed {index} practice{" "}
            {index === 1 ? "question" : "questions"}.
          </p>
          <div className="drivers-ed-complete-actions">
            <button
              type="button"
              className="drivers-ed-new-session"
              onClick={() => chooseAnotherSession()}
            >
              Choose another session
            </button>
            {extensionCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  prepareAdaptive(index);
                  setSessionLength(index + extensionCount);
                  setPractice({ phase: "question", index, stageIndex });
                }}
              >
                Continue with {extensionCount} more{" "}
                {extensionCount === 1 ? "question" : "questions"}
              </button>
            )}
            {guided && nextGuided && (
              <button
                type="button"
                onClick={() => {
                  chooseAnotherSession(nextGuided.id);
                }}
              >
                Next distinction
              </button>
            )}
          </div>
          <CategoryProgress
            questions={bankOrder}
            attempts={history}
            sessionId={sessionId}
            saveStatus={saveStatus}
          />
          <details className="drivers-ed-complete-mastery">
            <summary>Concept mastery and next steps</summary>
            <LearningOverview questions={bankOrder} attempts={history} />
          </details>
        </section>
      )}
      <div className="drivers-ed-dialogs">
        <nav
          className="drivers-ed-toolbar"
          aria-label="Drivers Ed tools"
          inert={resetting}
        >
          {reference && (
            <button
              className="drivers-ed-reference-trigger"
              type="button"
              aria-label="Quality guide"
              aria-haspopup="dialog"
              title="Quality guide"
              onClick={(event) => {
                referenceTrigger.current = event.currentTarget;
                setReferenceSelection("");
              }}
            >
              {qualityGuideIconSrc ? (
                <img
                  className="drivers-ed-tool-icon"
                  src={qualityGuideIconSrc}
                  alt=""
                  width="28"
                  height="28"
                />
              ) : (
                <svg
                  className="drivers-ed-tool-icon"
                  aria-hidden="true"
                  viewBox="0 0 28 28"
                  width="28"
                  height="28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="14" cy="14" r="11" />
                  <circle cx="14" cy="14" r="2" />
                  <path d="M4 10h20M12 16l-3 8M16 16l3 8" />
                </svg>
              )}
            </button>
          )}
          <button
            className="drivers-ed-progress-trigger"
            type="button"
            aria-label="Progress"
            aria-haspopup="dialog"
            title="Progress"
            ref={progressTrigger}
            onClick={() => setProgressOpen(true)}
          >
            <svg
              className="drivers-ed-tool-icon"
              aria-hidden="true"
              viewBox="0 0 28 28"
              width="28"
              height="28"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M5 23V15M14 23V5M23 23V10" />
            </svg>
          </button>
          <button
            className="drivers-ed-help-trigger"
            type="button"
            aria-label="Help"
            aria-haspopup="dialog"
            title="Help"
            ref={helpTrigger}
            onClick={() => helpDialog.current?.showModal()}
          >
            <span className="drivers-ed-tool-icon" aria-hidden="true">
              ?
            </span>
          </button>
        </nav>
        {reference && referenceSelection !== null && (
          <QualityGuideDialog
            content={reference}
            questions={questions}
            selectedId={referenceSelection || undefined}
            onClose={() => setReferenceSelection(null)}
          />
        )}
        <dialog
          ref={progressDialog}
          className="drivers-ed-progress-dialog"
          aria-label="Drivers Ed progress"
          onClose={() => {
            setProgressOpen(false);
            progressTrigger.current?.focus();
          }}
        >
          <div className="drivers-ed-help-header">
            <h2>Your progress</h2>
            <button
              className="dialog-close"
              type="button"
              aria-label="Close progress"
              title="Close progress"
              autoFocus
              onClick={() => progressDialog.current?.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          {progressOpen && (
            <div
              className="drivers-ed-dialog-content"
              role="region"
              aria-label="Progress details"
            >
              {historyStatus !== "available" && (
                <p role="status">
                  Your practice history could not be loaded. These results may
                  be incomplete.
                </p>
              )}
              <CategoryProgress
                questions={bankOrder}
                attempts={history}
                sessionId={sessionId}
                saveStatus={saveStatus}
              />
              <LearningOverview questions={bankOrder} attempts={history} />
            </div>
          )}
        </dialog>
        <dialog
          ref={helpDialog}
          className="drivers-ed-help-dialog"
          aria-label="Drivers Ed help"
          onCancel={(event) => {
            if (resetting) event.preventDefault();
          }}
          onClose={() => {
            setConfirmReset(false);
            helpTrigger.current?.focus();
          }}
        >
          <div className="drivers-ed-help-header">
            <h2>Help</h2>
            <button
              className="dialog-close"
              type="button"
              aria-label="Close help"
              title="Close help"
              autoFocus
              disabled={resetting}
              onClick={() => helpDialog.current?.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <div
            className="drivers-ed-dialog-content"
            role="region"
            aria-label="Help content"
          >
            <section aria-labelledby="drivers-ed-answer-help-title">
              <h3 id="drivers-ed-answer-help-title">Answering questions</h3>
              <p>
                Swiping, an arrow key, or an answer button submits your answer.
                Feedback stays open until you continue.
              </p>
              <p>
                After answering, use View statement or swipe horizontally across
                the card to revisit the statement. Use View answer or swipe
                again to return to the result. Flipping does not change your
                answer. On a desktop, you can also drag the card with the mouse.
              </p>
              <p>
                Long statements scroll inside the card. When the text overflows,
                vertical touch gestures scroll; use the Business or Technical
                constraint button for those answers. Horizontal swipes and arrow
                keys remain available.
              </p>
              <dl className="drivers-ed-help-directions">
                <dt>Up</dt>
                <dd>Business constraint</dd>
                <dt>Down</dt>
                <dd>Technical constraint</dd>
                <dt>Left</dt>
                <dd>Functional requirement</dd>
                <dt>Right</dt>
                <dd>Quality attribute</dd>
              </dl>
            </section>
            {stage && mode === "adaptive-preview" && question && (
              <section aria-labelledby="drivers-ed-selection-help-title">
                <h3 id="drivers-ed-selection-help-title">
                  About this question
                </h3>
                <p>
                  {learning.recommendations[question.id]?.text ??
                    "Continuing your saved session."}
                </p>
              </section>
            )}
            <section aria-labelledby="drivers-ed-progress-help-title">
              <h3 id="drivers-ed-progress-help-title">Your progress</h3>
              {saveStatus === "failed" && (
                <p>
                  Progress could not be saved. Keep this tab open to avoid
                  losing your answers.
                </p>
              )}
              {saveStatus !== "failed" && (
                <p
                  role="status"
                  aria-label="Progress save status"
                  data-save-state={saveStatus}
                >
                  {saveStatus === "saved"
                    ? "Your progress is saved in this browser."
                    : "Saving progress…"}
                </p>
              )}
              <p>
                Your progress stays in this browser only. Clearing browser data
                or running low on storage may erase it.
              </p>
              {(sessionLength === undefined ||
                phase === "complete" ||
                storageUnavailable) &&
                (confirmReset ? (
                  <div>
                    <p>
                      Delete all saved Drivers Ed sessions and answers on this
                      browser?
                    </p>
                    <button
                      type="button"
                      disabled={resetting}
                      onClick={async () => {
                        setResetting(true);
                        setResetError(false);
                        try {
                          await onReset(() => setResetBlocked(true));
                        } catch {
                          setResetError(true);
                          setResetBlocked(false);
                          setResetting(false);
                        }
                      }}
                    >
                      Delete local progress
                    </button>
                    <button
                      type="button"
                      disabled={resetting}
                      onClick={() => setConfirmReset(false)}
                    >
                      Keep progress
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmReset(true)}>
                    Reset local progress
                  </button>
                ))}
              {resetting && (
                <p role="status">
                  {resetBlocked
                    ? "Close other ArchiTinker tabs to finish deleting local progress."
                    : "Deleting local progress…"}
                </p>
              )}
              {resetError && (
                <p role="alert">
                  Local progress could not be deleted. Try again when browser
                  storage is available.
                </p>
              )}
            </section>
          </div>
        </dialog>
      </div>
    </div>
  );
}
