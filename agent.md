# AGENT.md — Instructions for AI Coding Agents

This file tells any AI agent (Claude, Copilot, Cursor, Gemini, etc.) how to start, continue, and modify the **School Library Self-Service App** safely. **Read this file and `plan.md` fully before changing anything.** If the two ever conflict, `plan.md` defines _what_ to build; this file defines _how_ to work.

---

## 1. Project Summary

A responsive web app that replaces paper-based school library borrowing. Students can:

1. **Search books**
2. **Request reservations**
3. **View borrowing history**
4. **Receive overdue alerts**

Plus an **AI library search** that suggests related books from titles, themes and reading levels (rule-based engine + Gemini API, shown as an editable draft that the user must accept).

**The main engineering challenge is modelling responsive asynchronous flows and consistent error handling.** Every feature must handle loading, success, empty, error, retry, timeout and conflict states.

**Stack:** React (Vite) + JavaScript, Node.js + Express REST API, Gemini AI API, Git, Vitest + React Testing Library (client), Jest + Supertest (server). No TypeScript unless the owner asks.

---

## 2. Before You Do Anything (Start Protocol)

1. Read `plan.md` (theme, tokens, components, API, phases) and `docs/decisions.md` (decision log, if present).
2. Run `git status` and `git log --oneline -15` to see the current state and the last completed phase.
3. Determine the **current phase** from `plan.md` checkboxes and git tags (`phase-N-*`). Work on that phase only.
4. Install dependencies and run the existing tests **before** editing, so you know the baseline: if tests already fail, report it, do not hide it.
5. State briefly what you are about to do and which phase/checklist item it belongs to.
6. Work on a feature branch (`feature/<phase>-<name>`), never directly on `main`.

If the repo is empty, start at **Phase 0** in `plan.md` and create the structure exactly as specified in its "Folder structure" section.

---

## 3. Golden Rules

1. **Follow the phases in order.** Do not start a later phase's features while an earlier phase is incomplete. Do not skip tests to move faster.
2. **Stay in scope.** Build only what the current checklist item asks. Items listed under "Out of Scope for v1" in `plan.md` must not be built unless the owner explicitly asks.
3. **Do not break working code.** Run the full test suite before and after every change. Never leave the repo in a failing state.
4. **Make small, reviewable changes.** One logical change per commit. Avoid sweeping refactors, mass renames, or reformatting untouched files.
5. **Don't invent.** If a requirement, endpoint, or data field is unclear or missing from `plan.md`, ask the owner or pick the simplest option and record it in `docs/decisions.md`. Never fabricate library APIs: check the installed package's docs or source.
6. **Don't add dependencies casually.** Prefer what's already installed. Before adding a package, justify it in `docs/decisions.md` (why, size, alternatives). No duplicate libraries for the same job.
7. **Never commit secrets.** `GEMINI_API_KEY` and any other secrets live only in `.env` (git-ignored). Keep `.env.example` updated with placeholder values.
8. **Don't delete or rewrite tests to make them pass.** Fix the code, or explain clearly why a test's expectation is wrong and get approval.

---

## 4. Architecture Rules

### Structure

Follow the folder layout in `plan.md` section 4. Put code where it belongs:

- `client/src/components/ui` — primitives (Button, Input, Badge, Card…)
- `client/src/components/common` — composites (Modal, Toast, Banner, EmptyState, ErrorState…)
- `client/src/components/layout` — AppShell, Header, NavBar, PageContainer…
- `client/src/features/<feature>` — feature-specific components, hooks, and API calls
- `client/src/pages` — thin pages that **only compose** components
- `server/src/routes` → `controllers` → `services` → `data` (repositories). Routes stay thin; business logic lives in services; data access only through the repository layer.

### Server

- Every route validates input with the shared validation middleware.
- Every error goes through `AppError` and the central `errorHandler`. Never send ad-hoc error shapes.
- **All API errors use this format:**
  ```json
  {
    "error": {
      "code": "BOOK_UNAVAILABLE",
      "message": "...",
      "details": {},
      "requestId": "..."
    }
  }
  ```
  Use only the error codes listed in `plan.md` (add new ones to the plan and decision log).
- Do not call the data files directly from controllers; use repositories so storage can later be swapped for a database.

### Client

- All network calls go through `client/src/api/apiClient` (timeout, abort, error normalisation, retry for idempotent GETs). **Never call `fetch` directly in components.**
- All async UI uses `useAsync` / `AsyncBoundary` so loading, error, empty and success states stay consistent.
- Pages never contain raw styling or business logic.

---

## 5. UI & Design Rules (Consistency Is Mandatory)

The UI is **component-driven**. Consistency is a core requirement.

1. **Reuse before you create.** Check `components/ui`, `components/common`, and the `/styleguide` page first. Only create a new component if no existing one fits, and then add it to the styleguide with a test.
2. **Use design tokens only.** Colours, fonts, spacing, radius, and shadows come from `client/src/styles/tokens.css` (CSS custom properties). **No hard-coded hex values, font names, or magic pixel spacing in components.**
3. **Variants are props** (`variant`, `size`), not one-off classes or inline styles.
4. **Theme ("Reading Nook")** — palette and fonts are defined in `plan.md` section 2:
   - Headings: Merriweather · Body/UI: Nunito Sans · Mono: JetBrains Mono
   - Status colours always mean the same thing: green = available/success, amber = due soon/reserved/waiting, red = overdue/error, purple = AI-generated content.
5. **Mobile-first and responsive** from 360px up. Test at 360 / 768 / 1024 / 1280.
6. **Accessibility is part of "done":** semantic HTML, labels on every input, visible focus states, keyboard navigation, WCAG AA contrast, `aria-live` for toasts/alerts. Touch targets at least 44×44px.
7. **Plain, friendly copy** suitable for students. Error messages explain what happened and what to do next; never show raw errors or stack traces.

---

## 6. Async Flow & Error Handling Requirements

Every data-driven feature **must** implement and test all of these where applicable:

| State                  | Requirement                                                                  |
| ---------------------- | ---------------------------------------------------------------------------- |
| Loading                | Skeleton or spinner; no layout jump                                          |
| Success                | Clear feedback (toast or inline update)                                      |
| Empty                  | `EmptyState` with a helpful message/action                                   |
| Error                  | `ErrorState` or `Banner` with a **Retry** action when retryable              |
| Timeout / network down | Friendly message; offline banner via `navigator.onLine`                      |
| Conflict (409)         | Specific message (e.g. already reserved, book unavailable)                   |
| Race conditions        | Abort superseded requests (`AbortController`); ignore stale responses        |
| Duplicate actions      | Disable buttons while pending; server-side idempotency guard                 |
| Optimistic updates     | Used for reservations and mark-as-read, with **rollback + toast on failure** |
| Polling (alerts)       | Exponential backoff; fail silently without spamming the user                 |

Retry with backoff applies to **idempotent GET requests only**. Never auto-retry POST/PATCH/DELETE.

---

## 7. AI Feature Rules (Security & Safety Critical)

1. **Gemini is called from the server only.** The API key must never reach the client bundle, logs, or git history.
2. **Approved inputs only:** send catalogue fields (title, themes, reading level) and the student's reading level. **Never send student names, IDs, or any personal data.**
3. **Recommend only catalogue books.** Pass a candidate shortlist; validate returned book IDs against the catalogue and discard anything unknown.
4. Request **structured JSON**, validate it against a schema before use, and treat model output as untrusted (render as text, never as HTML).
5. Apply a timeout, one retry at most, and rate limiting.
6. **Always fall back** to the rule-based engine (reviewed glossary + scoring + readability rules) if Gemini fails, times out, is rate limited, or the key is missing. The app must work fully with AI disabled.
7. **Human-in-the-loop is required:** suggestions appear as an **editable draft** labelled "AI-generated"; nothing is saved or applied until the user clicks **Accept**. Reject/discard must always be available.
8. Tests must use a **mocked** Gemini client. Never call the real API in automated tests.
9. The glossary (`server/src/data/glossary.json`) is a reviewed asset: do not silently change entries; note changes in the decision log.

---

## 8. Testing Requirements

- **Every new feature or bug fix ships with tests.** No exceptions for "small" changes.
- **Client:** Vitest + React Testing Library (components, hooks, async states). Use MSW or mocked fetch for network; fake timers for polling and date logic.
- **Server:** Jest + Supertest for each endpoint (happy path + each error code), plus unit tests for services (overdue calculation, rule-based engine, validators).
- **AI:** mock Gemini for success, malformed output, invalid IDs, timeout, rate limit, and fallback.
- **E2E (Phase 9):** search → reserve → history → alert → AI suggestion accept.
- **Accessibility:** run axe checks on primitives and pages.
- Tests must be deterministic: no real network, no reliance on current time (inject/mocks dates), no test-order dependence.

**Definition of Done for any task:**

- [ ] Code works for happy path _and_ all relevant async/error states
- [ ] Uses existing components and design tokens
- [ ] Tests added/updated and the **full suite passes** (client and server)
- [ ] Lint and format pass
- [ ] Responsive and accessible checks done
- [ ] `plan.md` checklist ticked, `docs/decisions.md` updated if a decision was made
- [ ] No secrets, console noise, or dead code left behind

---

## 9. Git & Workflow

- Branch: `feature/<phase>-<short-name>`; merge to `dev` via PR; `main` stays stable.
- **Conventional commits:** `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`. Imperative, concise messages.
- Commit small and often. Never commit `node_modules`, `.env`, build output, or large generated files.
- Do **not** force-push, rewrite shared history, or delete branches/tags unless the owner asks.
- At the end of a phase: all checklist items ticked, tests green, then tag `phase-N-<name>`.

---

## 10. Sample Data

- Seed data lives in `server/src/data/` (books, students, loans, reservations). It must stay **realistic and varied**: multiple genres, themes, and reading levels, plus overdue and due-soon loans so alerts can be demonstrated.
- Keep seed data deterministic. Dates should be generated **relative to "today"** in a seed script (or injectable clock), so overdue/due-soon cases stay valid over time.
- Never put real student information in the data.

---

## 11. Common Pitfalls — Do NOT

- ❌ Skip ahead to later phases or add features not in `plan.md`
- ❌ Hard-code colours, fonts, spacing, or API URLs
- ❌ Call `fetch`/Gemini directly from components or controllers
- ❌ Create a new component when an existing one fits
- ❌ Return error shapes that differ from the standard format
- ❌ Auto-retry non-idempotent requests
- ❌ Ignore loading/empty/error states "for now"
- ❌ Expose the Gemini key, or send personal data to the AI
- ❌ Apply AI suggestions without explicit user acceptance
- ❌ Weaken, skip, or delete tests to get green
- ❌ Add dependencies, change folder structure, or refactor broadly without recording why
- ❌ Use `any`-style shortcuts like swallowing errors with empty `catch` blocks
- ❌ Leave the repo broken at the end of your session

---

## 12. When Unsure

1. Re-read `plan.md` and `docs/decisions.md`.
2. Look at how a similar feature or component already does it, and match that.
3. If still unclear, **ask the owner** a specific question (offer your recommended default), rather than guessing on anything that affects architecture, data model, API shape, or scope.
4. If you must proceed, choose the simplest reversible option and document it.

---

## 13. End-of-Session Handoff

Before finishing, leave the project easy to resume:

1. Ensure tests, lint, and build pass; the working tree is committed.
2. Update the `plan.md` checkboxes for what's done.
3. Append to `docs/decisions.md`: decisions made, trade-offs, and anything deferred.
4. Give the owner a short summary:
   - **Done:** what was completed (and which phase item)
   - **State:** test/lint status
   - **Next:** the exact next checklist item
   - **Blockers/Questions:** anything needing a human decision

---

## 14. Quick Reference

```bash
# Install
cd client && npm install
cd ../server && npm install

# Run (two terminals)
cd server && npm run dev      # API on http://localhost:5000
cd client && npm run dev      # App on http://localhost:5173

# Test
cd server && npm test
cd client && npm test

# Lint / format
npm run lint && npm run format
```

> Exact ports and script names are defined in each `package.json` and `README.md` once Phase 0 is complete. If they differ from the above, the `package.json` files are the source of truth, and this section should be updated.

| Need                          | Look in                                      |
| ----------------------------- | -------------------------------------------- |
| Theme, tokens, fonts, palette | `plan.md` §2, `client/src/styles/tokens.css` |
| Component list & rules        | `plan.md` §3, `/styleguide` page             |
| API endpoints & error codes   | `plan.md` §4                                 |
| Async/error patterns          | `plan.md` §5, this file §6                   |
| AI rules                      | `plan.md` §6, this file §7                   |
| Phases & checklists           | `plan.md` §7                                 |
| Past decisions                | `docs/decisions.md`                          |
