import { EmptyState, ErrorState } from "./index.jsx";
import { Skeleton } from "../ui/index.jsx";

/** Renders one consistent state boundary for data-backed sections. */
export function AsyncBoundary({
  status,
  data,
  error,
  retry,
  isEmpty,
  emptyTitle = "Nothing here yet",
  emptyChildren,
  children,
  loadingLabel = "Loading content",
}) {
  if (status === "idle" || status === "loading") {
    return (
      <div aria-label={loadingLabel} role="status">
        <Skeleton variant="card" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <ErrorState onRetry={retry}>
        {error?.message || "Check your connection and try again."}
      </ErrorState>
    );
  }

  if (isEmpty?.(data)) {
    return <EmptyState title={emptyTitle}>{emptyChildren}</EmptyState>;
  }

  return children(data);
}
