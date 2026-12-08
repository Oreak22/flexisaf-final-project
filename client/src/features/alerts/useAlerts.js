import { useCallback, useEffect, useRef, useState } from "react";
import { listAlerts, markAlertRead } from "../../api/libraryApi.js";
import { useAuth } from "../../context/AuthContext.jsx";

/** Poll alerts with exponential backoff after silent failures. */
export function useAlerts({ interval = 30000 } = {}) {
  const { student } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const failureCount = useRef(0);
  const controllerRef = useRef(null);

  const load = useCallback(async () => {
    if (!student?.id) return;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setStatus("loading");
    try {
      const response = await listAlerts(student.id, {
        signal: controller.signal,
        retries: 0,
      });
      setAlerts(response.data);
      setError(null);
      setStatus("success");
      failureCount.current = 0;
    } catch (caughtError) {
      if (caughtError.code === "REQUEST_ABORTED") return;
      failureCount.current += 1;
      setError(caughtError);
      setStatus("error");
    }
  }, [student]);

  useEffect(() => {
    let cancelled = false;
    let retryTimer;
    queueMicrotask(() => {
      if (!cancelled) load();
    });
    const timer = window.setInterval(() => {
      const backoff = Math.min(300000, interval * 2 ** failureCount.current);
      if (failureCount.current === 0) load();
      else retryTimer = window.setTimeout(load, backoff);
    }, interval);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.clearTimeout(retryTimer);
      controllerRef.current?.abort();
    };
  }, [interval, load]);

  const markRead = useCallback(
    async (alertId) => {
      const previous = alerts;
      setAlerts((current) =>
        current.map((alert) =>
          alert.id === alertId
            ? { ...alert, readAt: new Date().toISOString() }
            : alert,
        ),
      );
      try {
        const response = await markAlertRead(alertId);
        setAlerts((current) =>
          current.map((alert) =>
            alert.id === alertId ? response.data : alert,
          ),
        );
      } catch (caughtError) {
        setAlerts(previous);
        throw caughtError;
      }
    },
    [alerts],
  );

  const unreadCount = alerts.filter((alert) => !alert.readAt).length;
  return { alerts, unreadCount, status, error, reload: load, markRead };
}
