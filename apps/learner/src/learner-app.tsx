import { activityId, DriversEdDevelopmentView } from "@architinker/drivers-ed";
import {
  useEffect,
  useRef,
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

const homeRoute = "#/";
const driversEdRoute = `#/activities/${activityId}`;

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
        <strong aria-current="page">Driver’s Ed</strong>
      </div>
    </nav>
  );
}

export function LearnerApp() {
  const route = useSyncExternalStore(subscribeToRoute, readRoute);
  const isPractice = route === driversEdRoute;
  const main = useRef<HTMLElement>(null);
  const previousRoute = useRef(route);

  useEffect(() => {
    document.title =
      route === driversEdRoute ? "Driver’s Ed | ArchiTinker" : "ArchiTinker";
    if (previousRoute.current !== route) {
      main.current?.focus();
      previousRoute.current = route;
    }
  }, [route]);

  return (
    <div className={isPractice ? "shell shell--practice" : "shell"}>
      {isPractice ? (
        <PracticeNavigation position="top" />
      ) : (
        <header>
          <a
            className="wordmark"
            href={homeRoute}
            aria-current={route === homeRoute ? "page" : undefined}
          >
            <span className="wordmark-icon" aria-hidden="true">
              A
            </span>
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
          />
        ) : route === homeRoute ? (
          <>
            <h1>Software architecture practice</h1>
            <section className="activity" aria-labelledby="drivers-ed">
              <h2 id="drivers-ed">Driver’s Ed</h2>
              <p>
                Practice classifying candidate architectural drivers and
                requirements.
              </p>
              <a className="entry-link" href={driversEdRoute}>
                Open Driver’s Ed
              </a>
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
      {isPractice && <PracticeNavigation position="bottom" />}
    </div>
  );
}
