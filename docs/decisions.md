# Decision Log

## Phase 0 — Project foundations

- **JavaScript over TypeScript:** The project brief specifies React + Vite with JavaScript. Converted the existing Vite TypeScript starter to JavaScript rather than carrying unused TypeScript config into the app.
- **Separate client and server packages:** Kept the planned `client/` and `server/` boundaries so each app has independent scripts and dependencies.
- **In-memory health API foundation:** Added an Express app with a `/api/health` route and configurable CORS origin. Feature data storage remains for its planned phase.
- **Local API proxy:** Vite forwards `/api` to `localhost:5000`, keeping client requests on a relative path during local development.
- **Test tools:** Vitest + React Testing Library are configured for the client; Jest + Supertest are configured for the server. Their initial smoke tests make no network calls.
- **Branching:** `main` is the stable base, `dev` is the integration branch, and phase work uses `feature/<phase>-<name>` branches. Commit messages use Conventional Commits.
