# School Library Self-Service App — Project Plan

## 1. Overview

**Problem:** Paper-based borrowing causes delays for students and librarians.

**Solution:** A responsive web app where students search books, request reservations, view borrowing history, and receive overdue alerts. An AI-assisted search suggests related books from titles, themes and reading levels.

**Main engineering challenge:** Model responsive asynchronous flows (loading, success, empty, retry, timeout, conflict) and handle errors consistently across the UI and API.

**Showcase deliverables:**

- Working prototype with seeded sample data
- Tested core flows (search, reserve, history, overdue alerts, AI suggestions)
- README explaining design and technical decisions

**Stack:** React (Vite) + JavaScript, Node.js + Express REST API, Gemini AI API, Git, Vitest + React Testing Library (frontend), Jest + Supertest (backend).

---

## 2. Design Theme

**Theme name:** _"Reading Nook"_ — warm, calm, friendly, and academic without feeling stiff. Think a sunlit school library: paper tones, deep ink-blue text, and a few cheerful accent colours that signal status.

**Design principles**

1. **Clarity first:** big tap targets, high contrast, plain language (students aged roughly 8–18).
2. **Consistent status language:** the same colour and icon always mean the same thing (available, reserved, overdue).
3. **Every async action shows its state:** loading, success, error, retry.
4. **Mobile-first, then scale up:** most students will use phones or shared tablets.
5. **Accessible by default:** WCAG AA contrast, visible focus rings, keyboard navigable, ARIA live regions for alerts.

### Colour palette

| Token                   | Hex       | Usage                                                |
| ----------------------- | --------- | ---------------------------------------------------- |
| `--color-primary-700`   | `#1F3A5F` | Headings, primary buttons (hover), nav background    |
| `--color-primary-600`   | `#2A4D7C` | Primary buttons, links                               |
| `--color-primary-100`   | `#E3ECF7` | Primary tints, selected states                       |
| `--color-secondary-500` | `#E07A3F` | Accent / call to action (Reserve), highlights        |
| `--color-secondary-100` | `#FCEBDD` | Accent tint backgrounds                              |
| `--color-bg`            | `#FBF7F0` | App background (warm paper)                          |
| `--color-surface`       | `#FFFFFF` | Cards, modals, inputs                                |
| `--color-border`        | `#E4DCCB` | Dividers, card borders                               |
| `--color-text`          | `#1C2433` | Body text                                            |
| `--color-text-muted`    | `#5B6578` | Secondary text, metadata                             |
| `--color-success`       | `#2E7D5B` | Available, confirmed, returned                       |
| `--color-success-bg`    | `#DDF1E7` | Success badge/toast background                       |
| `--color-warning`       | `#C98A00` | Due soon, reserved/waiting                           |
| `--color-warning-bg`    | `#FFF2CC` | Warning badge background                             |
| `--color-danger`        | `#C0392B` | Overdue, errors                                      |
| `--color-danger-bg`     | `#FADDD9` | Error banner/badge background                        |
| `--color-ai`            | `#6B4EC7` | AI suggestion accents (distinct from status colours) |
| `--color-ai-bg`         | `#EEE9FB` | AI suggestion draft background                       |

Dark mode is out of scope for v1 (optional stretch goal).

### Typography

| Role                    | Font                          | Fallback                | Notes                                       |
| ----------------------- | ----------------------------- | ----------------------- | ------------------------------------------- |
| Headings                | **Merriweather** (600/700)    | Georgia, serif          | Bookish, friendly serif                     |
| Body / UI               | **Nunito Sans** (400/600/700) | system-ui, sans-serif   | Rounded, highly legible for younger readers |
| Monospace (ISBN, codes) | **JetBrains Mono** (400)      | ui-monospace, monospace | Used sparingly                              |

**Type scale (rem):** 0.75 (caption) · 0.875 (small) · 1 (body) · 1.125 (lead) · 1.25 (h4) · 1.5 (h3) · 1.875 (h2) · 2.25 (h1)
**Line height:** 1.5 body, 1.25 headings. **Minimum body size:** 16px.

### Spacing, radius, shadow tokens

- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64 px (`--space-1` … `--space-8`)
- **Radius:** 6px (inputs), 12px (cards), 999px (badges/pills)
- **Shadow:** `--shadow-sm: 0 1px 2px rgba(28,36,51,.08)`, `--shadow-md: 0 4px 12px rgba(28,36,51,.10)`
- **Breakpoints:** 480 (sm), 768 (md), 1024 (lg), 1280 (xl)

---

## 3. Component-Driven UI Strategy

All UI is built from a shared component library so styling lives in one place. Pages only compose components; they never hold raw styling decisions. Design tokens are CSS custom properties in `styles/tokens.css`, consumed by CSS Modules (or plain CSS per component).

### Component tiers

**Tier 1 — Primitives (`components/ui`)**
`Button`, `IconButton`, `Input`, `Select`, `Checkbox`, `Badge`, `Chip`, `Card`, `Avatar`, `Spinner`, `Skeleton`, `Icon`, `Tooltip`, `VisuallyHidden`

**Tier 2 — Composites (`components/common`)**
`SearchBar`, `FilterPanel`, `Modal`, `Drawer`, `Toast` + `ToastProvider`, `Banner` (inline alert), `Pagination`, `Tabs`, `EmptyState`, `ErrorState` (with retry), `ConfirmDialog`, `FormField` (label + input + error text), `StatusBadge`

**Tier 3 — Feature components (`features/*`)**

- Books: `BookCard`, `BookList`, `BookDetail`, `AvailabilityIndicator`, `ReadingLevelTag`
- Reservations: `ReserveButton`, `ReservationList`, `ReservationItem`, `ReservationStatusTimeline`
- History: `HistoryTable`, `HistoryRow`, `DueDateLabel`
- Alerts: `OverdueAlertBanner`, `AlertList`, `AlertItem`, `NotificationBell`
- AI: `AISuggestionPanel`, `SuggestionDraftEditor`, `AcceptRejectBar`, `ReadingLevelSelect`

**Tier 4 — Layout (`components/layout`)**
`AppShell`, `Header`, `NavBar` (bottom nav on mobile, side/top on desktop), `PageContainer`, `PageHeader`, `Grid`, `Stack`

### Async-state components (core to the main challenge)

- `AsyncBoundary` — wraps any data-driven section; renders `Skeleton` while loading, `ErrorState` with retry on failure, `EmptyState` on empty data, and children on success.
- `useAsync` / `useApi` hooks — standard `{ status, data, error, retry }` state machine (`idle → loading → success | error`).
- `ErrorBoundary` — catches unexpected render errors.

### Component rules

1. Every component has defined props, defaults, and a short doc comment.
2. Variants are props (`variant="primary|secondary|ghost|danger"`, `size="sm|md|lg"`), not ad-hoc classes.
3. No hard-coded colours, fonts or spacing outside `tokens.css`.
4. Each Tier 1–2 component gets a unit test and is listed on an in-app `/styleguide` page (lightweight alternative to Storybook).
5. Accessibility is part of "done": labels, roles, focus states.

---

## 4. Architecture

### Folder structure

```
school-library-app/
├── README.md
├── plan.md
├── .gitignore
├── client/                     # React + Vite
│   └── src/
│       ├── api/                # fetch wrapper, endpoint modules, error normalizer
│       ├── components/
│       │   ├── ui/             # primitives
│       │   ├── common/         # composites
│       │   └── layout/
│       ├── features/
│       │   ├── books/
│       │   ├── reservations/
│       │   ├── history/
│       │   ├── alerts/
│       │   └── ai-suggestions/
│       ├── hooks/              # useAsync, useDebounce, useToast, useAuth
│       ├── context/            # AuthContext (mock student login), ToastContext
│       ├── pages/              # SearchPage, BookPage, ReservationsPage, HistoryPage, AlertsPage, StyleguidePage
│       ├── styles/             # tokens.css, global.css, fonts
│       ├── utils/
│       └── tests/
└── server/                     # Node + Express
    ├── src/
    │   ├── app.js
    │   ├── server.js
    │   ├── routes/
    │   ├── controllers/
    │   ├── services/           # business logic, glossary/rule-based engine, gemini service
    │   ├── middleware/         # errorHandler, validate, rateLimit, requestId
    │   ├── data/               # seed JSON (books, students, loans, reservations)
    │   ├── utils/              # AppError, logger, dates
    │   └── tests/
    └── .env.example
```

### Data storage

Start with JSON seed files loaded into an in-memory repository layer (easy to run, easy to test). Wrap access behind repository functions so it can be swapped for SQLite/Postgres later. Document this decision in the README.

### Data model

- **Book:** `id, title, author, isbn, genre, themes[], readingLevel, summary, coverUrl, copiesTotal, copiesAvailable`
- **Student:** `id, name, gradeLevel, readingLevel`
- **Loan:** `id, studentId, bookId, borrowedAt, dueAt, returnedAt|null, status (active|returned|overdue)`
- **Reservation:** `id, studentId, bookId, status (pending|ready|cancelled|fulfilled|expired), createdAt, updatedAt`
- **Alert:** `id, studentId, loanId, type (due_soon|overdue), message, readAt|null`

### REST API

| Method | Endpoint                                       | Purpose                                                    |
| ------ | ---------------------------------------------- | ---------------------------------------------------------- |
| GET    | `/api/books?q=&genre=&level=&available=&page=` | Search / filter books                                      |
| GET    | `/api/books/:id`                               | Book detail                                                |
| POST   | `/api/reservations`                            | Create reservation request (`studentId`, `bookId`)         |
| GET    | `/api/reservations?studentId=`                 | List my reservations                                       |
| DELETE | `/api/reservations/:id`                        | Cancel reservation                                         |
| GET    | `/api/students/:id/loans`                      | Borrowing history (filter by status)                       |
| GET    | `/api/students/:id/alerts`                     | Overdue / due-soon alerts                                  |
| PATCH  | `/api/alerts/:id/read`                         | Mark alert as read                                         |
| POST   | `/api/suggestions`                             | AI / rule-based related-book suggestions (returns a draft) |
| GET    | `/api/health`                                  | Health check                                               |

### Standard error format

All API errors return one JSON shape so the client can handle them uniformly:

```json
{
  "error": {
    "code": "BOOK_UNAVAILABLE",
    "message": "All copies are currently on loan.",
    "details": {},
    "requestId": "abc123"
  }
}
```

**Planned error codes:** `VALIDATION_ERROR` (400), `NOT_FOUND` (404), `DUPLICATE_RESERVATION` (409), `BOOK_UNAVAILABLE` (409), `RATE_LIMITED` (429), `AI_UNAVAILABLE` (503), `AI_TIMEOUT` (504), `INTERNAL_ERROR` (500).

---

## 5. Async Flows & Error Handling (Main Challenge)

### Flows to model

| Flow                  | Happy path                                                              | Failure / edge cases to handle                                                                                                                      |
| --------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Book search**       | Debounced input → loading skeleton → results                            | Empty results, network failure + retry, slow response, **stale/out-of-order responses** (cancel with `AbortController`), invalid query              |
| **Reservation**       | Click Reserve → pending state → success toast → status updates          | Double-click / duplicate (disable + idempotency), book no longer available (409), network drop, **optimistic update with rollback**, server timeout |
| **Borrowing history** | Load list → filter by status                                            | Empty history, partial load failure, pagination errors                                                                                              |
| **Overdue alerts**    | Poll/fetch on load + interval → bell badge + banner                     | Polling failure (silent retry with backoff, don't spam user), mark-as-read failure rollback                                                         |
| **AI suggestions**    | Submit → "thinking" state → editable draft → user accepts/edits/rejects | Gemini timeout, invalid/unsafe/malformed response, rate limit, API key missing → **automatic fallback to rule-based engine**                        |

### Client-side patterns

- Central `apiClient` with: base URL, JSON parsing, **timeout**, `AbortController` support, error normalization into `{ code, message, status, retryable }`.
- **Retry with exponential backoff** for idempotent GETs only (max 3 attempts).
- `useAsync` hook state machine so every screen has consistent loading/error/empty/success.
- **Optimistic UI** for reservations and mark-as-read, with rollback + toast on failure.
- **Race-condition handling:** abort superseded search requests; ignore stale responses.
- **Offline / network banner** using `navigator.onLine` events.
- User-friendly error copy (no raw stack traces); technical detail logged to console in dev only.
- Toasts for transient results, inline `Banner`/`ErrorState` for persistent failures.

### Server-side patterns

- Central `errorHandler` middleware + `AppError` class.
- Request validation middleware (e.g. `zod` or `express-validator`) on every route.
- Simulated latency/failure toggle (`?simulate=slow|error` or env flag) in dev to **demonstrate and test** async/error states.
- Timeouts + `AbortController` on Gemini calls; rate limiting (`express-rate-limit`).
- Request ID on each request for traceability.
- Idempotency guard on reservation creation (same student + book + active status = 409).

---

## 6. AI Library Search — Hybrid Approach

Implement **both** options from the brief, with the rule-based engine acting as the fallback for the API-integrated one.

### Option A — Rule-based (offline, deterministic)

- **Reviewed glossary** (`server/src/data/glossary.json`): maps themes to synonyms/related themes (e.g. `space → astronomy, planets, astronauts`), plus simple-word replacements and learning hints, curated/reviewed by a librarian (documented in README).
- **Scoring:** weighted match on shared themes + genre + author + reading-level proximity to the student's level.
- **Readability rules:** pick simpler wording for descriptions when the learner level is low (shorter sentences, glossary substitutions).
- Output: ranked list of related books with a short "why this suggestion" reason.

### Option B — API-integrated (Gemini)

- Server-side only; **API key never exposed to the client** (`.env`, `GEMINI_API_KEY`).
- **Approved inputs only:** the prompt is built from the catalogue's approved fields (title, themes, reading level) and the student's reading level — no personal data (name, ID) is sent.
- Prompt constrains the model to **recommend only books that exist in the catalogue** (pass a shortlist of candidate IDs; validate returned IDs against the catalogue and discard anything else).
- Request structured JSON output; validate against a schema before use.
- Timeout, retry once, rate limit, and graceful fallback to Option A.

### Human-in-the-loop requirement

- Suggestions are shown as an **editable draft** in `SuggestionDraftEditor` (user can remove items, reorder, edit the note).
- Nothing is saved or applied until the user clicks **Accept**. Reject/discard is always available.
- Clear "AI-generated suggestion" label using `--color-ai` styling.

---

## 7. Build Phases

Each phase ends with working, committed code, passing tests, and a short README note on decisions made.

### Phase 0 — Project Setup & Foundations

- [x] Initialise Git repo, `.gitignore`, branch strategy (`main`, `dev`, feature branches), conventional commit messages.
- [x] Scaffold `client` (Vite + React) and `server` (Express); set up ESLint + Prettier; `npm` scripts for dev/test.
- [x] Add `.env.example`; configure CORS and a proxy for local dev.
- [x] Set up test runners (Vitest + RTL, Jest + Supertest).
- [x] Create `README.md` skeleton and `docs/decisions.md` (running decision log).
- **Done when:** both apps start, `/api/health` responds, a sample test passes in each package.

### Phase 1 — Design System & Component Library

- [x] Implement `tokens.css` (colours, fonts, spacing, radius, shadows, breakpoints); load fonts.
- [x] Build Tier 1 primitives, then Tier 2 composites (including `Toast`, `Banner`, `Modal`, `EmptyState`, `ErrorState`, `Skeleton`).
- [x] Build layout components (`AppShell`, `NavBar`, `PageContainer`) with mobile-first responsiveness.
- [x] Create `/styleguide` page showing every component and variant.
- [x] Unit tests for primitives and composites; accessibility checks (axe).
- **Done when:** all shared components render in the styleguide, tested, responsive from 360px up.

### Phase 2 — Backend API & Sample Data

- [x] Create seed data: ~40–60 books (varied genres, themes, reading levels), ~8 students, loans (including overdue and due-soon cases), a few reservations.
- [x] Repository layer + services; implement books, reservations, loans, alerts endpoints.
- [x] Validation, central error handler, `AppError`, request IDs, standard error format.
- [x] Simulated latency/failure toggles for dev.
- [x] Supertest integration tests for every endpoint, including error cases.
- **Done when:** all endpoints documented (in README) and tests pass for happy and failure paths.

### Phase 3 — Frontend Data Layer & Async Foundation

- [x] Build `apiClient` (timeout, abort, error normalisation, retry/backoff).
- [x] Build `useAsync`, `useDebounce`, `ToastContext`, `AsyncBoundary`, `ErrorBoundary`, offline banner.
- [x] Mock student "login" (`AuthContext`) — select a seeded student; no real auth in v1.
- [x] Tests for client, hooks, and `AsyncBoundary` states using mocked fetch.
- **Done when:** a demo screen can show loading → success → error → retry reliably.

### Phase 4 — Feature 1: Book Search

- [x] `SearchBar` (debounced), `FilterPanel` (genre, reading level, availability), `BookCard`, `BookList`, pagination.
- [x] Book detail page with availability indicator.
- [x] Handle empty, error, slow, and stale-response scenarios.
- [x] Component + integration tests.
- **Done when:** a student can search, filter, and open a book on mobile and desktop.

### Phase 5 — Feature 2: Reservation Requests

- [x] `ReserveButton` with pending/success/error states, optimistic update + rollback.
- [x] Reservations page: list, status timeline, cancel with `ConfirmDialog`.
- [x] Handle duplicates (409), unavailable books, timeouts, double-clicks.
- [x] Tests for success, conflict, failure-rollback flows.
- **Done when:** reservation lifecycle works end-to-end with clear feedback in every state.

### Phase 6 — Feature 3: Borrowing History

- [x] `HistoryTable` (responsive: table on desktop, stacked cards on mobile), status filters, `DueDateLabel`.
- [x] Empty state ("No books borrowed yet"), error and retry handling.
- [x] Tests for rendering, filtering and failure states.
- **Done when:** a student sees accurate current and past loans.

### Phase 7 — Feature 4: Overdue Alerts

- [x] Server logic computing `due_soon` (≤2 days) and `overdue` alerts.
- [x] `NotificationBell`, `OverdueAlertBanner`, `AlertList`; mark-as-read with optimistic rollback.
- [x] Polling with backoff; silent failure handling; ARIA live region for new alerts.
- [x] Tests (use fake timers for polling and date logic).
- **Done when:** overdue/due-soon items surface prominently and update without page reloads.

### Phase 8 — AI Library Search (Related Books)

- [x] Build the rule-based engine + reviewed glossary; unit test scoring and readability rules.
- [x] Build Gemini service with prompt template, JSON schema validation, ID validation, timeout, fallback.
- [x] `AISuggestionPanel`, `SuggestionDraftEditor`, `AcceptRejectBar`; integrate into book detail and search pages.
- [x] Tests with a **mocked Gemini API** (success, malformed output, timeout, rate limit, fallback).
- **Done when:** suggestions appear as an editable draft, require acceptance, and still work with the API disabled.

### Phase 9 — Polish, Accessibility & Hardening

- [x] Responsive QA at 360 / 768 / 1024 / 1280; keyboard and screen-reader pass; contrast check.
- [x] Review all error messages for tone and clarity; consistent empty states.
- [x] Performance pass (lazy-load routes, image sizing, memoisation where measured).
- [x] Security pass: input validation, rate limiting, no secrets in repo, safe rendering of AI text.
- [x] Add end-to-end tests for core flows (Playwright) — search → reserve → history → alert.
- **Done when:** core flows pass E2E and a manual checklist.

### Phase 10 — Documentation & Showcase

- [x] Finish README (see outline below), add screenshots, seed-data notes, and test instructions.
- [x] Run final tests, lint, formatting checks, and client build; record a short demo walkthrough.
- [ ] Tag release (`v1.0.0`) from a stable, committed release candidate after merge and release review.
- **Done when:** a new developer can clone, install, run, and test in under 10 minutes.

---

## 8. Testing Strategy

| Layer             | Tool                            | What to test                                                               |
| ----------------- | ------------------------------- | -------------------------------------------------------------------------- |
| Unit (client)     | Vitest + React Testing Library  | UI components, hooks (`useAsync`), utils, error normaliser                 |
| Unit (server)     | Jest                            | Services, rule-based engine, overdue calculation, validators               |
| Integration (API) | Jest + Supertest                | Every endpoint, error format, status codes                                 |
| Async/error flows | Mocked fetch (MSW), fake timers | Loading/success/error/retry, race conditions, optimistic rollback, polling |
| AI                | Mocked Gemini client            | Success, malformed JSON, invalid IDs, timeout, fallback                    |
| E2E               | Playwright                      | Search → reserve → history → alert → AI suggestion accept                  |
| Accessibility     | jest-axe / Lighthouse           | Primitives and pages                                                       |

**Core flow test checklist**

- [ ] Search returns results; empty and error states render correctly
- [ ] Reserving an available book succeeds; duplicate returns 409 and shows a clear message
- [ ] Failed reservation rolls back the optimistic update
- [ ] History shows correct statuses; overdue items are flagged
- [ ] Overdue alerts appear and can be marked read
- [ ] AI suggestion appears as an editable draft and requires acceptance
- [ ] AI failure falls back to rule-based suggestions

---

## 9. Git Workflow

- Branches: `main` (stable), `dev` (integration), `feature/<phase>-<name>`.
- One feature branch per phase (or sub-feature); merge via pull request with a short checklist.
- Conventional commits: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`.
- Tag milestones at the end of each phase (e.g. `phase-4-search`).

---

## 10. README Outline (for the showcase)

1. **Project overview & problem statement**
2. **Features** (with screenshots)
3. **Quick start:** install, env setup, seed data, run, test
4. **Architecture:** diagram, folder structure, API reference
5. **Design decisions:** component strategy, theme, tokens, why in-memory JSON data, why hybrid AI
6. **Async flows & error handling:** state machine, optimistic updates, race conditions, retry/backoff, error format, with a table of failure scenarios
7. **AI feature:** rule-based vs Gemini, approved inputs, editable draft + accept requirement, fallback behaviour
8. **Testing:** strategy, how to run, coverage summary
9. **Accessibility & responsiveness notes**
10. **Limitations & future work:** real auth, librarian dashboard, real database, email/SMS alerts, barcode scanning for self-checkout, dark mode
11. **Credits & licences** (fonts, icons, sample data)

---

## 11. Out of Scope for v1 (Stretch Goals)

- Real authentication / role-based access (student vs librarian)
- Librarian admin dashboard (approve reservations, manage catalogue)
- Barcode/QR scanning for self-checkout
- Email/SMS/push notifications
- Persistent database (SQLite/Postgres)
- Dark mode and multi-language support

---

## 12. Suggested Starting Checklist (Day 1)

1. Create the repo and folder structure above.
2. Scaffold client and server; confirm `/api/health` from the client.
3. Create `tokens.css` with the colour, font and spacing tokens from Section 2.
4. Build `Button`, `Input`, `Card`, `Badge`, `Spinner` and view them on `/styleguide`.
5. Write the seed data file for books.
