import { useEffect, useState } from "react";
import { prepareForAppUpdate } from "@architinker/drivers-ed";

declare const __PWA_ENABLED__: boolean;

export function useOfflineLifecycle(safeToReload: boolean) {
  const [offlineReady, setOfflineReady] = useState(false);
  const [offlineError, setOfflineError] = useState(false);
  const [updateError, setUpdateError] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [controllerUpdated, setControllerUpdated] = useState(false);
  const [reloadRequested, setReloadRequested] = useState(false);

  useEffect(() => {
    if (!__PWA_ENABLED__) return;
    if (!("serviceWorker" in navigator)) {
      setOfflineError(true);
      return;
    }
    const events = new AbortController();
    const { signal } = events;
    const hadController = navigator.serviceWorker.controller !== null;
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      () => {
        if (hadController) {
          setControllerUpdated(true);
          setUpdateAvailable(true);
        }
      },
      { signal },
    );
    async function register() {
      const existing = await navigator.serviceWorker.getRegistration(
        new URL("./", document.baseURI).href,
      );
      if (signal.aborted) return;
      if (existing?.active) setOfflineReady(true);
      let registered: ServiceWorkerRegistration;
      try {
        registered = await navigator.serviceWorker.register(
          new URL("./sw.js", document.baseURI),
          {
            scope: "./",
            updateViaCache: "none",
          },
        );
      } catch {
        if (!signal.aborted) {
          if (existing?.active) setUpdateError(true);
          else setOfflineError(true);
        }
        return;
      }
      if (signal.aborted) return;
      setRegistration(registered);
      const observeInstall = () => {
        const worker = registered.installing;
        const inspect = () => {
          if (registered.active) setOfflineReady(true);
          if (
            registered.waiting &&
            registered.active &&
            registered.waiting !== registered.active
          ) {
            setUpdateAvailable(true);
            setUpdateError(false);
          }
          if (worker?.state === "redundant") {
            if (registered.active) setUpdateError(true);
            else setOfflineError(true);
          }
        };
        worker?.addEventListener("statechange", inspect, { signal });
        inspect();
      };
      registered.addEventListener("updatefound", observeInstall, { signal });
      observeInstall();
      const check = () => {
        registered.update().catch(() => {
          if (!signal.aborted) setUpdateError(true);
        });
      };
      window.addEventListener("online", check, { signal });
      document.addEventListener(
        "visibilitychange",
        () => {
          if (document.visibilityState === "visible") check();
        },
        { signal },
      );
    }
    register().catch(() => {
      if (!signal.aborted) setOfflineError(true);
    });
    return () => events.abort();
  }, []);

  useEffect(() => {
    if (!safeToReload || !reloadRequested || !controllerUpdated) return;
    let active = true;
    prepareForAppUpdate().then(
      () => {
        if (active) window.location.reload();
      },
      () => {
        if (active) {
          setUpdateError(true);
          setReloadRequested(false);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [safeToReload, reloadRequested, controllerUpdated]);

  async function updateApp() {
    if (!safeToReload || reloadRequested) return;
    try {
      await prepareForAppUpdate();
      if (!registration?.waiting && !controllerUpdated)
        throw new Error("The update is no longer waiting.");
      setReloadRequested(true);
      const waiting = registration?.waiting;
      if (waiting) {
        const onStateChange = () => {
          if (waiting.state === "activated") {
            waiting.removeEventListener("statechange", onStateChange);
            setControllerUpdated(true);
          } else if (waiting.state === "redundant") {
            waiting.removeEventListener("statechange", onStateChange);
            setUpdateError(true);
            setReloadRequested(false);
          }
        };
        waiting.addEventListener("statechange", onStateChange);
        waiting.postMessage({ type: "SKIP_WAITING" });
      }
    } catch {
      setUpdateError(true);
    }
  }

  async function checkForUpdates() {
    setUpdateError(false);
    try {
      await registration?.update();
    } catch {
      setUpdateError(true);
    }
  }

  return {
    enabled: __PWA_ENABLED__,
    offlineReady,
    offlineError,
    updateError,
    updateAvailable,
    reloadRequested,
    updateApp,
    checkForUpdates,
  };
}
