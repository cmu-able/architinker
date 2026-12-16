import { activityId, DriversEdDevelopmentView } from "@architinker/drivers-ed";
import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
} from "react";

declare const __DRIVERS_ED_PREVIEW_STAGES__: ComponentProps<
  typeof DriversEdDevelopmentView
>["stages"];

const homeRoute = "#/";
const driversEdRoute = `#/activities/${activityId}`;

function subscribeToRoute(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readRoute() {
  return window.location.hash || homeRoute;
}

export function LearnerApp() {
  const route = useSyncExternalStore(subscribeToRoute, readRoute);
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
    <div
      className={route === driversEdRoute ? "shell shell--practice" : "shell"}
    >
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
      <main ref={main} tabIndex={-1}>
        {route === driversEdRoute ? (
          <>
            <a className="back-link" href={homeRoute}>
              <span aria-hidden="true">←</span>
              Back to activities
            </a>
            <DriversEdDevelopmentView stages={__DRIVERS_ED_PREVIEW_STAGES__} />
          </>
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
                Open Driver’s Ed development preview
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
    </div>
  );
}
