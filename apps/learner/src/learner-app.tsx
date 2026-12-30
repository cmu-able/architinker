import {
  activityId,
  DriversEdDevelopmentView,
  DriversEdProgressOverview,
  hasResumableSession,
  QualityAttributeGuide,
} from "@architinker/drivers-ed";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from "react";

declare const __DRIVERS_ED_QUESTIONS__: NonNullable<
  ComponentProps<typeof DriversEdDevelopmentView>["questions"]
>;
declare const __DRIVERS_ED_GUIDE__: NonNullable<
  ComponentProps<typeof DriversEdDevelopmentView>["guide"]
>;

declare const __DRIVERS_ED_BANK_VERSION__: string;
declare const __DRIVERS_ED_REFERENCE__: ComponentProps<
  typeof QualityAttributeGuide
>["content"];

import { useOfflineLifecycle } from "./offline-lifecycle.ts";

const homeRoute = "#/";
const driversEdRoute = `#/activities/${activityId}`;
const qualityGuideRoute = `${driversEdRoute}/qualities`;

function subscribeToRoute(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readRoute() {
  return window.location.hash || homeRoute;
}

function PracticeNavigation({ position }: { position: "top" | "bottom" }) {
  return (
    <nav
      className={`practice-navigation practice-navigation--${position}`}
      aria-label="Activity navigation"
    >
      <a
        className="practice-back"
        href={homeRoute}
        aria-label="Back to activities"
      >
        <span aria-hidden="true">←</span>
      </a>
      <div className="practice-location">
        ArchiTinker <span aria-hidden="true">/</span>{" "}
        <strong className="activity-label" aria-current="page">
          <img
            className="activity-icon"
            src={`${import.meta.env.BASE_URL}drivers-ed-icon.svg`}
            alt=""
            width="30"
            height="30"
          />
          Driver’s Ed
        </strong>
      </div>
    </nav>
  );
}

export function LearnerApp() {
  const [canResume, setCanResume] = useState(false);
  const route = useSyncExternalStore(subscribeToRoute, readRoute);
  const [path, query] = route.split("?");
  const requestedQuality = new URLSearchParams(query).get("quality");
  const initialQualityFocus = requestedQuality ?? undefined;
  const isPractice = path === driversEdRoute;
  const isReference =
    path === qualityGuideRoute ||
    path?.startsWith(`${qualityGuideRoute}/`) === true;
  const selectedQuality = path?.startsWith(`${qualityGuideRoute}/`)
    ? path.slice(qualityGuideRoute.length + 1)
    : undefined;
  const selectedQualityName = __DRIVERS_ED_REFERENCE__.entries.find(
    ({ id }) => id === selectedQuality,
  )?.name;
  const [activitySafe, setActivitySafe] = useState(false);
  const safeToReload = !isPractice || activitySafe;
  const offline = useOfflineLifecycle(safeToReload);
  const main = useRef<HTMLElement>(null);
  const previousRoute = useRef(route);

  useEffect(() => {
    if (isPractice) setActivitySafe(false);
    if (isPractice && requestedQuality !== null) {
      // The activity captures this entry suggestion before the shell consumes it.
      // Reload must resume the learner's eventual choice, including a different focus.
      window.history.replaceState(window.history.state, "", driversEdRoute);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
    document.title = isPractice
      ? "Driver’s Ed | ArchiTinker"
      : isReference
        ? `${selectedQualityName ? `${selectedQualityName} | ` : ""}Quality attribute guide | Driver’s Ed`
        : "ArchiTinker";
    if (previousRoute.current !== route) {
      if (!isReference) main.current?.focus();
      previousRoute.current = route;
    }
  }, [route, isPractice, isReference, selectedQualityName, requestedQuality]);

  useEffect(() => {
    if (route !== homeRoute) return;
    let active = true;
    hasResumableSession().then(
      (value) => {
        if (active) setCanResume(value);
      },
      () => {
        if (active) setCanResume(false);
      },
    );
    return () => {
      active = false;
    };
  }, [route]);

  return (
    <div
      className={
        isPractice
          ? "shell shell--practice"
          : isReference
            ? "shell shell--reference"
            : "shell"
      }
    >
      {isPractice ? (
        <PracticeNavigation position="top" />
      ) : (
        <header>
          <a
            className="wordmark"
            href={homeRoute}
            aria-current={route === homeRoute ? "page" : undefined}
          >
            <img
              className="wordmark-icon"
              src={`${import.meta.env.BASE_URL}icon.svg`}
              alt=""
              width="30"
              height="30"
            />
            ArchiTinker
          </a>
        </header>
      )}
      <main ref={main} tabIndex={-1}>
        {isPractice ? (
          <DriversEdDevelopmentView
            questions={__DRIVERS_ED_QUESTIONS__}
            guide={__DRIVERS_ED_GUIDE__}
            bankVersion={__DRIVERS_ED_BANK_VERSION__}
            onUpdateSafetyChange={setActivitySafe}
            reference={__DRIVERS_ED_REFERENCE__}
            {...(initialQualityFocus ? { initialQualityFocus } : {})}
          />
        ) : isReference ? (
          <>
            <a className="back-link reference-exit" href={homeRoute}>
              Back to activities
            </a>
            <QualityAttributeGuide
              content={__DRIVERS_ED_REFERENCE__}
              questions={__DRIVERS_ED_QUESTIONS__}
              selectedId={selectedQuality}
              navigation={{
                kind: "links",
                exit: { href: homeRoute, label: "Back to activities" },
                href: (id) =>
                  id ? `${qualityGuideRoute}/${id}` : qualityGuideRoute,
              }}
              onPractice={(id) => {
                window.location.hash = `${driversEdRoute}?quality=${encodeURIComponent(id)}`;
              }}
            />
          </>
        ) : route === homeRoute ? (
          <>
            <h1>Software architecture practice</h1>
            <section className="activity" aria-labelledby="drivers-ed">
              <h2 className="activity-label" id="drivers-ed">
                <img
                  className="activity-icon"
                  src={`${import.meta.env.BASE_URL}drivers-ed-icon.svg`}
                  alt=""
                  width="30"
                  height="30"
                />
                Driver’s Ed
              </h2>
              <p>
                Practice classifying candidate architectural drivers and
                requirements.
              </p>
              <a className="entry-link" href={driversEdRoute}>
                {canResume ? "Resume Driver’s Ed" : "Open Driver’s Ed"}
              </a>
              <a className="entry-link" href={qualityGuideRoute}>
                Explore quality attributes
              </a>
              <DriversEdProgressOverview questions={__DRIVERS_ED_QUESTIONS__} />
            </section>
          </>
        ) : (
          <>
            <h1>Page unavailable</h1>
            <a className="back-link" href={homeRoute}>
              Back to activities
            </a>
          </>
        )}
      </main>
      {offline.enabled && safeToReload && (
        <details
          className="offline-status"
          aria-label="Offline practice and updates"
          open={
            offline.updateAvailable ||
            offline.offlineError ||
            offline.updateError
          }
        >
          <summary>
            {offline.updateAvailable
              ? "App update available"
              : "App & offline settings"}
          </summary>
          <p
            role="status"
            aria-label="Offline availability"
            data-offline-state={
              offline.offlineReady
                ? "ready"
                : offline.offlineError
                  ? "unavailable"
                  : "preparing"
            }
          >
            {offline.offlineReady
              ? "You can practice offline in this browser."
              : offline.offlineError
                ? "Offline practice is unavailable. Keep this page open to continue."
                : "Preparing offline practice…"}
          </p>
          {offline.updateAvailable ? (
            <button
              type="button"
              disabled={offline.reloadRequested}
              onClick={() => void offline.updateApp()}
            >
              Update app
            </button>
          ) : (
            offline.offlineReady && (
              <button
                type="button"
                onClick={() => void offline.checkForUpdates()}
              >
                Check for updates
              </button>
            )
          )}
          {offline.updateError && (
            <p role="status">
              Update could not be completed. You can keep using this copy. Check
              that your progress is saved, then try again when online.
            </p>
          )}
        </details>
      )}
      {isPractice && <PracticeNavigation position="bottom" />}
    </div>
  );
}
