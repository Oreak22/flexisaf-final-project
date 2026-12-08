import { useCallback, useEffect, useRef, useState } from "react";

/** Standard loading state machine for API-backed UI. */
export function useAsync(task, { immediate = true } = {}) {
  const [status, setStatus] = useState(immediate ? "loading" : "idle");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const activeRequest = useRef(null);
  const controllerRef = useRef(null);

  const execute = useCallback(
    async (...args) => {
      const requestId = {};
      if (controllerRef.current) controllerRef.current.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      activeRequest.current = requestId;
      setStatus("loading");
      setError(null);

      try {
        const result = await task(...args, { signal: controller.signal });
        if (activeRequest.current === requestId) {
          setData(result);
          setStatus("success");
        }
        return result;
      } catch (caughtError) {
        if (activeRequest.current === requestId) {
          setError(caughtError);
          setStatus("error");
        }
        throw caughtError;
      }
    },
    [task],
  );

  useEffect(() => {
    let cancelled = false;
    if (immediate) {
      queueMicrotask(() => {
        if (!cancelled) execute().catch(() => undefined);
      });
    }
    return () => {
      cancelled = true;
      activeRequest.current = null;
      controllerRef.current?.abort();
    };
  }, [execute, immediate]);

  const retry = useCallback(() => execute(), [execute]);

  return { status, data, error, execute, retry };
}
