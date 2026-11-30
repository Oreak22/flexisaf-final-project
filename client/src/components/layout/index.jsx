import { Icon } from "../ui/index.jsx";
import "./layout.css";

const defaultLinks = [
  { href: "/styleguide", label: "Styleguide", icon: "book" },
];

/** Shared page frame with header, responsive navigation, and content area. */
export function AppShell({ children, navItems = defaultLinks, activePath }) {
  return (
    <div className="layout-app-shell">
      <Header>
        <a
          aria-label="School Library home"
          className="layout-brand"
          href="/styleguide"
        >
          <Icon name="book" />
          <span>School Library</span>
        </a>
      </Header>
      <div className="layout-app-shell__body">
        <NavBar activePath={activePath} items={navItems} />
        <main className="layout-app-shell__main">{children}</main>
      </div>
    </div>
  );
}

/** Site header used by the shared application shell. */
export function Header({ children, actions }) {
  return (
    <header className="layout-header">
      {children || <span className="layout-header__title">School Library</span>}
      {actions ? <div className="layout-header__actions">{actions}</div> : null}
    </header>
  );
}

/** Navigation that stays at the bottom on phones and moves to the top on wider screens. */
export function NavBar({
  items = defaultLinks,
  activePath = window.location.pathname,
}) {
  return (
    <nav aria-label="Main navigation" className="layout-nav">
      {items.map((item) => (
        <a
          aria-current={activePath === item.href ? "page" : undefined}
          className="layout-nav__link"
          href={item.href}
          key={item.href}
        >
          {item.icon ? <Icon name={item.icon} /> : null}
          <span>{item.label}</span>
        </a>
      ))}
    </nav>
  );
}

/** Width-constrained content wrapper. */
export function PageContainer({
  as: Element = "div",
  className = "",
  children,
}) {
  return (
    <Element className={`layout-page-container ${className}`.trim()}>
      {children}
    </Element>
  );
}

/** Page title, supporting copy, and optional page-level actions. */
export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  level = 1,
}) {
  const Heading = `h${level}`;
  return (
    <header className="layout-page-header">
      <div>
        {eyebrow ? (
          <p className="layout-page-header__eyebrow">{eyebrow}</p>
        ) : null}
        <Heading>{title}</Heading>
        {description ? (
          <p className="layout-page-header__description">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="layout-page-header__actions">{actions}</div>
      ) : null}
    </header>
  );
}

/** Responsive CSS grid with a constrained column count. */
export function Grid({
  as: Element = "div",
  columns = 2,
  className = "",
  children,
}) {
  const columnCount = Math.min(4, Math.max(1, Number(columns) || 1));
  return (
    <Element
      className={`layout-grid layout-grid--${columnCount} ${className}`.trim()}
    >
      {children}
    </Element>
  );
}

/** Flexible row or column layout using shared spacing tokens. */
export function Stack({
  as: Element = "div",
  direction = "vertical",
  gap = "4",
  align = "stretch",
  className = "",
  children,
}) {
  const safeGap = ["1", "2", "3", "4", "5", "6", "7", "8"].includes(String(gap))
    ? gap
    : "4";
  return (
    <Element
      className={`layout-stack layout-stack--${direction} layout-stack--gap-${safeGap} layout-stack--align-${align} ${className}`.trim()}
    >
      {children}
    </Element>
  );
}
