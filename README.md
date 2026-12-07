# School Library Self-Service App

A responsive school library prototype for book search, reservations, borrowing history, and overdue alerts.

## Project status

The project is in **Phase 8: AI Library Search**. The client uses React, Vite, React Router, and Axios; the API uses Node.js and Express. Search is at `/books`, details at `/books/:bookId`, reservations at `/reservations`, history at `/history`, alerts at `/alerts`, the design system at `/styleguide`, and the async demo at `/phase-3`. AI drafts appear on book detail pages and require acceptance. See [plan.md](./plan.md) for the phased roadmap.

Phase 1 centralizes visual values in CSS tokens, bundles the three planned fonts locally, and groups reusable UI styles by component tier. Phase 2 adds a seeded, in-memory API for books, reservations, loans, and alerts. Phase 3 adds the API client, async state hook, debouncing, mock student selection, offline feedback, and consistent loading/error/empty boundaries. Implementation choices are recorded in [docs/decisions.md](./docs/decisions.md).

## Requirements

- Node.js 20 or newer
- npm

## Install

```sh
cd client && npm install
cd ../server && npm install
```

Copy `server/.env.example` to `server/.env` if you need to change the local API port or client origin. Secrets for later AI work belong in this ignored local file, never in client configuration.

## Run locally

```sh
npm run dev
```

The root script starts both packages. Vite serves the client on port 5173 and proxies `/api` requests to the Express API on port 5000. Check the API at <http://localhost:5000/api/health>.

The component catalogue is available at <http://localhost:5173/styleguide> and demonstrates the shared design tokens, controls, feedback patterns, and responsive layout components.

## API

All successful endpoints return JSON. List endpoints return `{ "data": [...] }`; book search also returns pagination metadata. Errors use `{ "error": { "code", "message", "details", "requestId" } }`, and every response includes the matching `X-Request-Id` header.

The API uses `VALIDATION_ERROR` (400), `NOT_FOUND` (404), `DUPLICATE_RESERVATION` and `BOOK_UNAVAILABLE` (409), and `INTERNAL_ERROR` (500). Unexpected server details are not sent in API responses.

| Method | Endpoint                                       | Purpose                                               |
| ------ | ---------------------------------------------- | ----------------------------------------------------- |
| GET    | `/api/health`                                  | Health check                                          |
| GET    | `/api/books?q=&genre=&level=&available=&page=` | Search and filter the catalogue (10 results per page) |
| GET    | `/api/books/:id`                               | Book details                                          |
| POST   | `/api/reservations`                            | Request a book with `{ "studentId", "bookId" }`       |
| GET    | `/api/reservations?studentId=&status=`         | List one student's reservations                       |
| DELETE | `/api/reservations/:id`                        | Cancel an active reservation                          |
| GET    | `/api/students/:id/loans?status=`              | Borrowing history, optionally filtered by status      |
| GET    | `/api/students/:id/alerts`                     | Seeded overdue and due-soon alerts                    |
| PATCH  | `/api/alerts/:id/read`                         | Mark an alert as read                                 |

The catalogue has 50 fictional books, eight fictional students, 24 loans, and six reservations. Loan dates are materialized from relative day offsets at startup, so overdue and due-soon examples stay current. Data changes live in memory and reset when the API restarts.

For local demonstrations, append `?simulate=slow` or `?simulate=error` to an API URL. Slow response delay defaults to one second and can be changed with `SIMULATED_LATENCY_MS`. Simulations are disabled in production.

## Tests and code quality

```sh
cd server && npm test && npm run lint && npm run format:check
cd ../client && npm test && npm run lint && npm run format:check
```

The client uses Vitest and React Testing Library. The API uses Jest and Supertest. Tests run without external services.

## Decisions

See [docs/decisions.md](./docs/decisions.md) for implementation decisions and trade-offs.
