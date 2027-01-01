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

function ActivityNavigation({
  onSettings,
  settingsNotice,
}: {
  onSettings: (trigger: HTMLButtonElement) => void;
  settingsNotice: boolean;
}) {
  return (
    <nav className="global-toolbar" aria-label="Application navigation">
      <a
        className="global-home"
        href={homeRoute}
        aria-label="Back to activities"
        title="Back to ArchiTinker"
      >
        <span aria-hidden="true">←</span>
        <img
          src={`${import.meta.env.BASE_URL}icon.svg`}
          alt=""
          width="30"
          height="30"
        />
      </a>
      <a
        className="global-activity-link"
        href={driversEdRoute}
        aria-label="Drivers Ed"
        title="Drivers Ed"
      >
        <img
          src={`${import.meta.env.BASE_URL}drivers-ed-icon.svg`}
          alt=""
          width="36"
          height="36"
        />
      </a>
      <button
        className="global-settings-trigger"
        type="button"
        aria-label="ArchiTinker settings"
        aria-haspopup="dialog"
        title={
          settingsNotice
            ? "ArchiTinker settings — update or notice available"
            : "ArchiTinker settings"
        }
        data-notice={settingsNotice}
        onClick={(event) => onSettings(event.currentTarget)}
      >
        <span aria-hidden="true">⚙︎</span>
      </button>
    </nav>
  );
}

export function LearnerApp() {
  const [canResume, setCanResume] = useState(false);
  const route = useSyncExternalStore(subscribeToRoute, readRoute);
  const [path, query] = route.split("?");
  const requestedQuality = new URLSearchParams(query).get("quality");
  const initialQualityFocus = requestedQuality ?? undefined;
  const isHome = route === homeRoute;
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
  const settingsDialog = useRef<HTMLDialogElement>(null);
  const settingsTrigger = useRef<HTMLButtonElement | null>(null);
  const settingsNotice =
    offline.updateAvailable || offline.offlineError || offline.updateError;
  function openSettings(trigger: HTMLButtonElement) {
    settingsTrigger.current = trigger;
    settingsDialog.current?.showModal();
  }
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
      ? "Drivers Ed | ArchiTinker"
      : isReference
        ? `${selectedQualityName ? `${selectedQualityName} | ` : ""}Quality attribute guide | Drivers Ed`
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
            : isHome
              ? "shell shell--home"
              : "shell"
      }
    >
      {isPractice || isReference ? (
        <ActivityNavigation
          onSettings={openSettings}
          settingsNotice={settingsNotice}
        />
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
          <button
            className="global-settings-trigger"
            type="button"
            aria-label="ArchiTinker settings"
            aria-haspopup="dialog"
            title="ArchiTinker settings"
            data-notice={settingsNotice}
            onClick={(event) => openSettings(event.currentTarget)}
          >
            <span aria-hidden="true">⚙︎</span>
          </button>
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
            qualityGuideIconSrc={`${import.meta.env.BASE_URL}drivers.svg`}
            {...(initialQualityFocus ? { initialQualityFocus } : {})}
          />
        ) : isReference ? (
          <QualityAttributeGuide
            content={__DRIVERS_ED_REFERENCE__}
            questions={__DRIVERS_ED_QUESTIONS__}
            selectedId={selectedQuality}
            navigation={{
              kind: "links",
              href: (id) =>
                id ? `${qualityGuideRoute}/${id}` : qualityGuideRoute,
            }}
            onPractice={(id) => {
              window.location.hash = `${driversEdRoute}?quality=${encodeURIComponent(id)}`;
            }}
          />
        ) : isHome ? (
          <>
            <h1>
              Software
              <br />
              architecture practice
            </h1>
            <section className="activity" aria-labelledby="drivers-ed">
              <h2 className="activity-label" id="drivers-ed">
                <img
                  className="activity-icon"
                  src={`${import.meta.env.BASE_URL}drivers-ed-icon.svg`}
                  alt=""
                  width="30"
                  height="30"
                />
                Drivers Ed
              </h2>
              <p>
                Practice classifying candidate architectural drivers and
                requirements.
              </p>
              <a
                className="entry-link"
                href={driversEdRoute}
                aria-label={canResume ? "Resume Drivers Ed" : "Open Drivers Ed"}
              >
                {canResume ? "Resume" : "Open"}
              </a>
              <DriversEdProgressOverview
                questions={__DRIVERS_ED_QUESTIONS__}
                showMastery={false}
              />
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
      {offline.enabled && settingsNotice && (
        <aside className="app-notice" aria-label="App notice">
          <p role="status">
            {offline.offlineError
              ? "Offline practice is unavailable. Keep this page open to continue."
              : offline.updateError
                ? "The app update could not be completed. You can keep practicing."
                : safeToReload
                  ? "An app update is available."
                  : "An app update is available. Stop or finish your session before updating."}
          </p>
          <button
            type="button"
            onClick={(event) => openSettings(event.currentTarget)}
          >
            Open app settings
          </button>
        </aside>
      )}
      <dialog
        className="global-settings-dialog"
        ref={settingsDialog}
        aria-label="ArchiTinker settings"
        onClose={() => settingsTrigger.current?.focus()}
      >
        <div className="global-settings-header">
          <h2>ArchiTinker settings</h2>
          <button
            className="dialog-close"
            type="button"
            aria-label="Close settings"
            title="Close settings"
            autoFocus
            onClick={() => settingsDialog.current?.close()}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div
          className="global-settings-dialog-content"
          role="region"
          aria-label="App settings content"
        >
          <p>
            App-wide settings apply across ArchiTinker. Practice tools and
            progress are in the Drivers Ed toolbar.
          </p>
          {!offline.enabled && (
            <p>
              Offline practice and app update controls are unavailable in this
              session.
            </p>
          )}
          {offline.enabled && (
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
              {offline.updateAvailable && safeToReload ? (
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
              {!safeToReload && (
                <p>
                  Stop or finish your session and save your progress before
                  updating the app.
                </p>
              )}
              {offline.updateError && (
                <p role="status">
                  Update could not be completed. You can keep using this copy.
                  Check that your progress is saved, then try again when online.
                </p>
              )}
            </details>
          )}
        </div>
      </dialog>
    </div>
  );
}
