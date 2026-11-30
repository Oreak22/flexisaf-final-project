import { cloneElement, isValidElement, useId } from "react";
import "./ui.css";

/** Shared button with the project's semantic variants and sizes. */
export function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  ...props
}) {
  return (
    <button
      className={`ui-button ui-button--${variant} ui-button--${size} ${className}`.trim()}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

/** Icon-only button that requires an accessible name. */
export function IconButton({ label, children, size = "md", ...props }) {
  return (
    <button
      aria-label={label}
      className={`ui-icon-button ui-icon-button--${size}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}

/** Text input with invalid and disabled states. */
export function Input({
  size = "md",
  invalid = false,
  className = "",
  ...props
}) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={`ui-input ui-input--${size} ${className}`.trim()}
      {...props}
    />
  );
}

/** Select control styled to match the shared input primitive. */
export function Select({
  size = "md",
  invalid = false,
  className = "",
  children,
  ...props
}) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={`ui-select ui-select--${size} ${className}`.trim()}
      {...props}
    >
      {children}
    </select>
  );
}

/** Labeled checkbox with a minimum 44px interactive target. */
export function Checkbox({ label, id, className = "", ...props }) {
  const generatedId = useId();
  const inputId = id || generatedId;
  return (
    <label className={`ui-checkbox ${className}`.trim()} htmlFor={inputId}>
      <input id={inputId} type="checkbox" {...props} />
      <span>{label}</span>
    </label>
  );
}

/** Compact status or category label. */
export function Badge({ children, variant = "neutral", className = "" }) {
  return (
    <span className={`ui-badge ui-badge--${variant} ${className}`.trim()}>
      {children}
    </span>
  );
}

/** Small category chip; pass onClick to make the chip interactive. */
export function Chip({
  children,
  variant = "default",
  onClick,
  onRemove,
  className = "",
}) {
  const content = (
    <>
      <span>{children}</span>
      {onRemove ? (
        <span aria-hidden="true" className="ui-chip__remove">
          ×
        </span>
      ) : null}
    </>
  );
  const classes = `ui-chip ui-chip--${variant} ${className}`.trim();

  if (onClick || onRemove) {
    return (
      <button
        aria-label={onRemove ? `Remove ${children}` : undefined}
        className={classes}
        onClick={onRemove || onClick}
        type="button"
      >
        {content}
      </button>
    );
  }

  return <span className={classes}>{content}</span>;
}

/** Surface container for grouping related content. */
export function Card({
  as: Element = "div",
  variant = "default",
  className = "",
  ...props
}) {
  return (
    <Element
      className={`ui-card ui-card--${variant} ${className}`.trim()}
      {...props}
    />
  );
}

/** Initials avatar with an accessible name. */
export function Avatar({ name, size = "md", className = "" }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <span
      aria-label={name}
      className={`ui-avatar ui-avatar--${size} ${className}`.trim()}
      role="img"
    >
      {initials}
    </span>
  );
}

/** Indicates that content is loading. */
export function Spinner({ label = "Loading", size = "md" }) {
  return (
    <span
      aria-label={label}
      className={`ui-spinner ui-spinner--${size}`}
      role="status"
    >
      <span aria-hidden="true" />
    </span>
  );
}

/** Placeholder block for content that is loading. */
export function Skeleton({ variant = "text", className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`ui-skeleton ui-skeleton--${variant} ${className}`.trim()}
    />
  );
}

const iconPaths = {
  search: "M11 11 20 20M16 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  close: "m5 5 14 14M19 5 5 19",
  check: "m4 12 5 5L20 6",
  "chevron-left": "m15 18-6-6 6-6",
  "chevron-right": "m9 18 6-6-6-6",
  menu: "M4 6h16M4 12h16M4 18h16",
  book: "M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22V4.5Zm0 0V22",
  info: "M12 8h.01M11 12h1v5h1m8-5a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  warning: "M12 3 2.7 19h18.6L12 3Zm0 6v4m0 3h.01",
  filter: "M4 6h16M7 12h10m-7 6h4",
};

/** Small inline SVG icon. Use label only when the icon conveys meaning by itself. */
export function Icon({ name, label, size = "md", className = "" }) {
  return (
    <svg
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={`ui-icon ui-icon--${size} ${className}`.trim()}
      fill="none"
      focusable="false"
      role={label ? "img" : undefined}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d={iconPaths[name] || iconPaths.book} />
    </svg>
  );
}

/** Visually hidden text that remains available to assistive technology. */
export function VisuallyHidden({
  as: Element = "span",
  className = "",
  ...props
}) {
  return (
    <Element className={`ui-visually-hidden ${className}`.trim()} {...props} />
  );
}

/** Hover- and keyboard-focusable helper text. */
export function Tooltip({ text, children }) {
  const tooltipId = useId();
  const trigger = isValidElement(children)
    ? cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], tooltipId]
          .filter(Boolean)
          .join(" "),
      })
    : children;
  return (
    <span className="ui-tooltip">
      {trigger}
      <span className="ui-tooltip__content" id={tooltipId} role="tooltip">
        {text}
      </span>
    </span>
  );
}
