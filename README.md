# School Library Self-Service App

A responsive school library prototype for finding books, requesting reservations, checking borrowing history, and reviewing due-date alerts. Related-book suggestions combine a deterministic catalogue scorer with an optional Gemini integration; suggestions stay editable until a student accepts them.

## Live app

![Deployement Link](https://flexisaf-finalproject.vercel.app/)

## Screenshots

![Book catalogue search and filters](docs/screenshots/catalogue.png)

![Editable related-book suggestion draft](docs/screenshots/book-detail.png)

## Project Decisions

The prototype favors seeded in-memory data and a mock student identity to keep the primary flows runnable without infrastructure. AI suggestions are advisory drafts and are neither persisted nor applied before acceptance. The client and Express API are separate services; `/api/*` routes to the API while other paths route to the client on Vercel. Future work could add real authentication and roles, a librarian dashboard, persistent storage, outbound notifications, barcode scanning, localization, and a dark theme.

See [docs/decisions.md](./docs/decisions.md) for implementation trade-offs and [plan.md](./plan.md) for the phase history.

## Presentation

[View the School Library Presentation](./School%20Library%20Presentation.pdf)

## Run Locally

Requirements: Node.js 20 or newer and npm.

```sh
npm install
npm --prefix client install
npm --prefix server install
npm run dev
```

Open <http://localhost:5173/books>. The API health check is at <http://localhost:5000/api/health>. The root development command starts both packages; Vite serves the client on port 5173 and proxies `/api` requests to Express on port 5000.

Gemini is optional. To use it locally, copy the example and add a key to the server environment file:

```sh
cp server/.env.example server/.env
```

Set `GEMINI_API_KEY` in `server/.env`. Without a key, the API returns rule-based suggestions. Never put the key in client code or Vite environment variables. Restart the server after changing environment values.

## Features

- Search 50 fictional catalogue records by title, author, theme, genre, reading level, and availability.
- View book details and request or cancel reservations with conflict feedback.
- Review seeded loans and date-aware overdue or due-soon alerts.
- Generate editable related-book drafts with Gemini when configured, or use the local rule-based fallback.
- Handle loading, empty, offline, timeout, retry, and failure states consistently.
- Use a responsive interface with keyboard navigation, accessible labels, and shared design tokens.

## Demo

Use the seeded student (Amina Yusuf) to explore search, reservations, history, alerts, and suggestions. A step-by-step flow, including the no-key AI fallback, is in [docs/demo-walkthrough.md](./docs/demo-walkthrough.md).

## Architecture

```mermaid
flowchart LR
	Browser[React client<br/>Vite] -->|same-origin /api requests| API[Express API]
	API --> Repo[In-memory repository]
	Repo --> Seed[JSON seed data]
	API -->|optional server-side request| Gemini[Gemini API]
	API -->|fallback| Rules[Rule-based suggestions]
```

The client and server are separate npm packages. The Express app constructs an isolated in-memory repository from JSON seed files at startup. The repository boundary keeps persistence replaceable, while the current prototype intentionally has no database or real authentication. The server alone calls Gemini; it sends approved catalogue fields and reading level, validates returned book IDs, and falls back to local rules when AI is unavailable.

On Vercel, the root [vercel.json](./vercel.json) defines `client` and `server` services. `/api/*` routes to Express and all other paths route to the Vite client. The Gemini key, if used, belongs in the server service's environment settings.

## Routes

| Path             | Page                                                    |
| ---------------- | ------------------------------------------------------- |
| `/books`         | Search and filter the catalogue                         |
| `/books/:bookId` | Book details, reservation action, and suggestion drafts |
| `/reservations`  | View or cancel reservations                             |
| `/history`       | Filter borrowing history                                |
| `/alerts`        | Review due-date alerts and mark them read               |

## API

All successful endpoints return JSON. Collection responses use a `data` property; search also returns pagination metadata. Errors use `{ "error": { "code", "message", "details", "requestId" } }`. Every response includes the matching `X-Request-Id` header. Unexpected server details are not returned to clients.

| Method | Endpoint                                       | Purpose                                  |
| ------ | ---------------------------------------------- | ---------------------------------------- |
| GET    | `/api/health`                                  | Health check                             |
| GET    | `/api/books?q=&genre=&level=&available=&page=` | Search and filter, 10 results per page   |
| GET    | `/api/books/:id`                               | Book details                             |
| POST   | `/api/reservations`                            | Reserve with `{ "studentId", "bookId" }` |
| GET    | `/api/reservations?studentId=&status=`         | List a student's reservations            |
| DELETE | `/api/reservations/:id`                        | Cancel an active reservation             |
| GET    | `/api/students/:id/loans?status=`              | Borrowing history, optionally filtered   |
| GET    | `/api/students/:id/alerts`                     | Due-soon and overdue alerts              |
| PATCH  | `/api/alerts/:id/read`                         | Mark an alert as read                    |
| POST   | `/api/suggestions`                             | Generate a related-book draft            |

Validation and domain errors include `VALIDATION_ERROR` (400), `NOT_FOUND` (404), `DUPLICATE_RESERVATION` and `BOOK_UNAVAILABLE` (409), rate-limit errors (429), and `INTERNAL_ERROR` (500).

## Seed Data And Persistence

The server loads 50 fictional books, eight fictional students, 24 loan records, and six reservation records from JSON files. Due dates are generated from relative day offsets at startup; alerts are derived from active loans, so overdue and due-soon examples move with the current date. Availability is derived from active loans. Changes to reservations and alerts exist only in memory and reset when the API process restarts. Seed data contains no real student records.

## Testing And Quality

Install dependencies as shown in Quick Start, then run:

```sh
npm --prefix server test
npm --prefix client test
npm --prefix server run lint
npm --prefix client run lint
npm --prefix server run format:check
npm --prefix client run format:check
npm --prefix client run build
```

The server suite uses Jest and Supertest; the client suite uses Vitest and React Testing Library. Unit and API tests do not call external services; Gemini is mocked. Run the Playwright core flow with:

```sh
npx --prefix client playwright install chromium
npm --prefix client run test:e2e
```

The end-to-end test starts the API and Vite development server through Playwright's `webServer` configuration, then exercises search, a book detail, history, and alerts.

For local async-state demos, append `?simulate=slow` or `?simulate=error` to an API URL. Slow responses default to one second and can be adjusted with `SIMULATED_LATENCY_MS`. Simulations are disabled in production.

## Accessibility And Responsive Design

The interface is designed mobile-first and was checked at 360, 768, 1024, and 1280 pixel widths. Shared controls and pages use semantic elements, visible focus states, accessible names, and live regions for asynchronous alerts. The client bundles Merriweather, Nunito Sans, and JetBrains Mono locally through Fontsource packages.
