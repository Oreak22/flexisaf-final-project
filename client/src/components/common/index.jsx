import {
  cloneElement,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  Button,
  Icon,
  IconButton,
  Input,
  VisuallyHidden,
} from "../ui/index.jsx";
import "./common.css";

/** Search form with an explicit accessible label and submit action. */
export function SearchBar({
  label = "Search books",
  placeholder = "Search by title, author, or theme",
  value,
  onChange,
  onSubmit,
  buttonLabel = "Search",
}) {
  const inputId = useId();
  return (
    <form
      className="common-search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(value);
      }}
      role="search"
    >
      <label className="ui-visually-hidden" htmlFor={inputId}>
        {label}
      </label>
      <Icon name="search" />
      <Input
        autoComplete="off"
        id={inputId}
        onChange={onChange}
        placeholder={placeholder}
        type="search"
        value={value}
      />
      <Button type="submit">{buttonLabel}</Button>
    </form>
  );
}

/** Native disclosure panel for optional filter controls. */
export function FilterPanel({
  title = "Filters",
  children,
  defaultOpen = false,
}) {
  return (
    <details className="common-filter-panel" open={defaultOpen || undefined}>
      <summary>
        <Icon name="filter" />
        {title}
      </summary>
      <div className="common-filter-panel__content">{children}</div>
    </details>
  );
}

/** Shared accessible focus and dismissal behavior for Modal and Drawer. */
function DialogSurface({ kind, open, onClose, title, children, actions }) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    const initialFocus = dialogRef.current?.querySelector(
      'button:not([disabled]), [href], input:not([disabled]), [tabindex="0"]',
    );
    (initialFocus || dialogRef.current)?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
      if (event.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]',
        );
        if (!focusable?.length) {
          event.preventDefault();
          dialogRef.current?.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!dialogRef.current?.contains(document.activeElement)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className={`common-dialog-backdrop common-dialog-backdrop--${kind}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section
        aria-describedby={descriptionId}
        aria-labelledby={titleId}
        aria-modal="true"
        className={`common-dialog common-dialog--${kind}`}
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="common-dialog__heading">
          <h2 id={titleId}>{title}</h2>
          <IconButton label="Close dialog" onClick={onClose}>
            <Icon name="close" />
          </IconButton>
        </div>
        <div className="common-dialog__body" id={descriptionId}>
          {children}
        </div>
        {actions ? (
          <div className="common-dialog__actions">{actions}</div>
        ) : null}
      </section>
    </div>,
    document.body,
  );
}

/** Modal dialog with Escape and backdrop dismissal. */
export function Modal({ open, onClose, title, children, actions }) {
  return (
    <DialogSurface
      actions={actions}
      kind="modal"
      onClose={onClose}
      open={open}
      title={title}
    >
      {children}
    </DialogSurface>
  );
}

/** Side-panel dialog that shares modal focus and dismissal behavior. */
export function Drawer({ open, onClose, title, children, actions }) {
  return (
    <DialogSurface
      actions={actions}
      kind="drawer"
      onClose={onClose}
      open={open}
      title={title}
    >
      {children}
    </DialogSurface>
  );
}

/** Context for transient feedback messages. */
const ToastContext = createContext(null);

/** Provides a live region and a showToast helper to descendants. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  function showToast(message, variant = "success") {
    nextId.current += 1;
    setToasts((current) => [
      ...current,
      { id: nextId.current, message, variant },
    ]);
  }

  function dismissToast(id) {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        aria-label="Notifications"
        className="common-toast-region"
        role="region"
      >
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            onDismiss={() => dismissToast(toast.id)}
            variant={toast.variant}
          >
            {toast.message}
          </Toast>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Access the toast notification action. */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context.showToast;
}

/** Single timed notification item. */
export function Toast({
  children,
  variant = "success",
  onDismiss,
  duration = 5000,
}) {
  useEffect(() => {
    if (!duration || !onDismiss) return undefined;
    const timer = window.setTimeout(onDismiss, duration);
    return () => window.clearTimeout(timer);
  }, [duration, onDismiss]);

  return (
    <div
      className={`common-toast common-toast--${variant}`}
      role={variant === "danger" ? "alert" : "status"}
    >
      <span>{children}</span>
      {onDismiss ? (
        <IconButton label="Dismiss notification" onClick={onDismiss} size="sm">
          <Icon name="close" size="sm" />
        </IconButton>
      ) : null}
    </div>
  );
}

/** Inline alert with optional dismissal and action. */
export function Banner({
  children,
  variant = "info",
  onDismiss,
  action,
  title,
}) {
  const isError = variant === "danger";
  return (
    <div
      className={`common-banner common-banner--${variant}`}
      role={isError ? "alert" : "status"}
    >
      <Icon name={isError ? "warning" : "info"} />
      <div className="common-banner__content">
        {title ? <strong>{title}</strong> : null}
        <div>{children}</div>
      </div>
      {action}
      {onDismiss ? (
        <IconButton label="Dismiss message" onClick={onDismiss} size="sm">
          <Icon name="close" size="sm" />
        </IconButton>
      ) : null}
    </div>
  );
}

/** Page navigation controls with current-page semantics. */
export function Pagination({
  page,
  pageCount,
  onPageChange,
  label = "Pagination",
}) {
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
  return (
    <nav aria-label={label} className="common-pagination">
      <Button
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        variant="ghost"
      >
        <Icon name="chevron-left" />
        <VisuallyHidden>Previous</VisuallyHidden>
      </Button>
      {pages.map((pageNumber) => (
        <Button
          aria-current={pageNumber === page ? "page" : undefined}
          aria-label={`Page ${pageNumber}`}
          key={pageNumber}
          onClick={() => onPageChange(pageNumber)}
          variant={pageNumber === page ? "primary" : "ghost"}
        >
          {pageNumber}
        </Button>
      ))}
      <Button
        aria-label="Next page"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
        variant="ghost"
      >
        <VisuallyHidden>Next</VisuallyHidden>
        <Icon name="chevron-right" />
      </Button>
    </nav>
  );
}

/** Accessible tab list with arrow-key navigation. */
export function Tabs({
  tabs,
  value,
  defaultValue,
  onChange,
  label = "Content tabs",
}) {
  const generatedId = useId();
  const [internalValue, setInternalValue] = useState(
    defaultValue || tabs[0]?.id,
  );
  const activeId = value ?? internalValue;

  function selectTab(id) {
    if (value === undefined) setInternalValue(id);
    onChange?.(id);
  }

  function handleKeyDown(event, currentIndex) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const nextIndex =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (currentIndex +
              (event.key === "ArrowRight" ? 1 : tabs.length - 1)) %
            tabs.length;
    const nextTab = tabs[nextIndex];
    selectTab(nextTab.id);
    document.getElementById(`${generatedId}-${nextTab.id}`)?.focus();
  }

  const selectedTab = tabs.find((tab) => tab.id === activeId) || tabs[0];
  if (!selectedTab) return null;

  return (
    <div className="common-tabs">
      <div aria-label={label} className="common-tabs__list" role="tablist">
        {tabs.map((tab, index) => (
          <button
            aria-controls={`${generatedId}-panel`}
            aria-selected={tab.id === selectedTab.id}
            className="common-tabs__tab"
            id={`${generatedId}-${tab.id}`}
            key={tab.id}
            onClick={() => selectTab(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            role="tab"
            tabIndex={tab.id === selectedTab.id ? 0 : -1}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        aria-labelledby={`${generatedId}-${selectedTab.id}`}
        className="common-tabs__panel"
        id={`${generatedId}-panel`}
        role="tabpanel"
        tabIndex={0}
      >
        {selectedTab.content}
      </div>
    </div>
  );
}

/** Friendly message for a successful query with no results. */
export function EmptyState({
  title = "Nothing here yet",
  children,
  action,
  icon = "book",
}) {
  return (
    <section className="common-state common-empty-state">
      <Icon name={icon} size="lg" />
      <h2>{title}</h2>
      {children ? <p>{children}</p> : null}
      {action}
    </section>
  );
}

/** Error message with an optional retry action. */
export function ErrorState({
  title = "We could not load this",
  children = "Check your connection and try again.",
  onRetry,
}) {
  return (
    <section className="common-state common-error-state" role="alert">
      <Icon name="warning" size="lg" />
      <h2>{title}</h2>
      <p>{children}</p>
      {onRetry ? (
        <Button onClick={onRetry} variant="danger">
          Try again
        </Button>
      ) : null}
    </section>
  );
}

/** Confirmation prompt built on the shared modal. */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
}) {
  const actions = (
    <>
      <Button onClick={onClose} variant="ghost">
        {cancelLabel}
      </Button>
      <Button onClick={onConfirm} variant="danger">
        {confirmLabel}
      </Button>
    </>
  );
  return (
    <Modal actions={actions} onClose={onClose} open={open} title={title}>
      {children}
    </Modal>
  );
}

/** Label, control, help, and validation message grouping. */
export function FormField({
  label,
  control,
  help,
  error,
  id,
  required = false,
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const helpId = help ? `${fieldId}-help` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;
  const fieldControl = cloneElement(control, {
    id: fieldId,
    "aria-describedby": describedBy,
    "aria-invalid": error ? true : undefined,
    required: required || undefined,
  });

  return (
    <div className="common-form-field">
      <label htmlFor={fieldId}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {fieldControl}
      {help ? (
        <span className="common-form-field__help" id={helpId}>
          {help}
        </span>
      ) : null}
      {error ? (
        <span className="common-form-field__error" id={errorId}>
          {error}
        </span>
      ) : null}
    </div>
  );
}

const statusVariants = {
  available: "success",
  confirmed: "success",
  returned: "success",
  reserved: "warning",
  waiting: "warning",
  due_soon: "warning",
  overdue: "danger",
  error: "danger",
  ai: "ai",
};

/** Maps known library statuses to the shared, consistent badge colours. */
export function StatusBadge({ status, children }) {
  const variant = statusVariants[status] || "neutral";
  const label = children || status.replaceAll("_", " ");
  return (
    <span className={`common-status-badge common-status-badge--${variant}`}>
      {label}
    </span>
  );
}
