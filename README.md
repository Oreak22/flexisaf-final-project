# School Library Self-Service App

A responsive school library prototype for book search, reservations, borrowing history, and overdue alerts.

## Project status

The project is in **Phase 1: Design System & Component Library**. The client uses React and Vite; the API uses Node.js and Express. The shared `Reading Nook` design system is available at `/styleguide`. See [plan.md](./plan.md) for the phased roadmap.

Phase 1 centralizes visual values in CSS tokens, bundles the three planned fonts locally, and groups reusable UI styles by component tier. The implementation and accessibility-testing choices are recorded in [docs/decisions.md](./docs/decisions.md).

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

In separate terminals:

```sh
cd server && npm run dev
```

```sh
cd client && npm run dev
```

Vite serves the client on port 5173 and proxies `/api` requests to the Express API on port 5000. Check the API at <http://localhost:5000/api/health>.

The component catalogue is available at <http://localhost:5173/styleguide> and demonstrates the shared design tokens, controls, feedback patterns, and responsive layout components.

## Tests and code quality

```sh
cd server && npm test && npm run lint && npm run format:check
cd ../client && npm test && npm run lint && npm run format:check
```

The client uses Vitest and React Testing Library. The API uses Jest and Supertest. Tests run without external services.

## Decisions

See [docs/decisions.md](./docs/decisions.md) for implementation decisions and trade-offs.
