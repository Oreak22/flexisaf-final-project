# Decision Log

## Phase 0 — Project foundations

- **JavaScript over TypeScript:** The project brief specifies React + Vite with JavaScript. Converted the existing Vite TypeScript starter to JavaScript rather than carrying unused TypeScript config into the app.
- **Separate client and server packages:** Kept the planned `client/` and `server/` boundaries so each app has independent scripts and dependencies.
- **In-memory health API foundation:** Added an Express app with a `/api/health` route and configurable CORS origin. Feature data storage remains for its planned phase.
- **Local API proxy:** Vite forwards `/api` to `localhost:5000`, keeping client requests on a relative path during local development.
- **Test tools:** Vitest + React Testing Library are configured for the client; Jest + Supertest are configured for the server. Their initial smoke tests make no network calls.
- **Branching:** `main` is the stable base, `dev` is the integration branch, and phase work uses `feature/<phase>-<name>` branches. Commit messages use Conventional Commits.

## Phase 1 — Design system and shared components

- **CSS custom properties:** Centralized the Reading Nook palette, typography, spacing, sizing, radii, shadows, and breakpoints in `client/src/styles/tokens.css`; component CSS uses these tokens for shared visual decisions.
- **Local font assets:** Added Merriweather, Nunito Sans, and JetBrains Mono through Fontsource packages so the planned typefaces ship with the client and do not require runtime font requests to a third party.
- **Accessibility checks:** Added `axe-core` to the client test setup. Color-contrast automation is disabled in jsdom because it has no layout/canvas rendering; contrast colors were chosen from the plan's palette and the warning text token is darkened for readable status labels.
- **Dialog behavior:** Modal and Drawer share one dialog implementation with Escape/backdrop dismissal, focus restoration, focus containment, and body scroll locking.
- **Component organization:** Primitives, composites, and layout components each have a shared CSS file per tier to keep visual rules centralized while allowing pages to compose documented components.
- **Responsive navigation:** The styleguide uses bottom navigation on small screens and moves it above content at the medium breakpoint; CSS custom properties cannot currently be used directly in media queries, so breakpoint values are repeated from the token scale there.

## Phase 2 — Backend API and sample data

- **In-memory repository:** Seed JSON is materialized into isolated in-memory repositories behind repository functions. This keeps the prototype easy to run and test while allowing a later storage replacement.
- **Relative loan dates:** Loan seed records use `dueInDays` and optional `returnedDaysAgo`; the seed builder converts them to ISO timestamps from an injected clock. Alert records are generated from outstanding loans at startup.
- **Demo student identity in reservation requests:** `POST /api/reservations` requires both `studentId` and `bookId` until Phase 3 adds the mock student context. The planned request body mentions only `bookId`, so the endpoint table now documents the actual shape.
- **Seed catalogue:** Added 50 fictional titles and eight fictional student profiles. `copiesAvailable` is derived from total copies minus outstanding seeded loans, which gives deterministic availability conflicts.
- **API envelopes:** Successful collection routes return `data`; book search additionally returns pagination metadata. Errors share the planned `error` envelope and include a per-request UUID in the response and `X-Request-Id` header.
- **Simulation controls:** `?simulate=slow|error` is available outside production. The slow delay defaults to one second and can be shortened with `SIMULATED_LATENCY_MS` for tests or demos.
