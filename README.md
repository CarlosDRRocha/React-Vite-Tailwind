# Task Manager — React + Vite + Tailwind CSS

[![CI](https://github.com/CarlosDRRocha/React-Vite-Tailwind/actions/workflows/ci.yml/badge.svg)](https://github.com/CarlosDRRocha/React-Vite-Tailwind/actions/workflows/ci.yml)

A task manager built with **React 18**, **Vite** and **Tailwind CSS**:
create, complete and delete tasks, search/filter, task stats, a detail page
with routing (React Router), and persistence in `localStorage`.

## Integrations (public APIs, no key required)

- **BrasilAPI holidays** (`brasilapi.com.br/api/feriados/v1/{year}`) — shows
  the next Brazilian holidays and can turn one into a task.
- **JSONPlaceholder todos** — imports sample tasks with loading/error states
  and de-duplication.
- **DummyJSON quotes** — a motivational quote of the day.
- **Java backend (Spring Boot)** — typed client in `src/services/api.js`
  that fetches events from `GET {VITE_API_URL}/api/event` (the shape of
  [API-SPRING-AWS](https://github.com/CarlosDRRocha/API-SPRING-AWS)). Copy
  `.env.example` to `.env` and set `VITE_API_URL` (for example
  `http://localhost:8090` for a local run). When it is not configured or
  the backend is unreachable, the UI explains it and the app keeps working
  offline with local tasks.

All integrations degrade gracefully: network failures show a message and
never break the local task list.

## Running locally

```bash
npm ci
npm run dev       # http://localhost:5173
npm test          # Vitest unit tests (API layer + task logic)
npm run build     # production build
npm run lint
```

## Stack

React 18 · Vite 5 · Tailwind CSS 3 · React Router 6 · Lucide icons · Vitest

## Author

Carlos Daniel Ribeiro Rocha — [GitHub](https://github.com/CarlosDRRocha) ·
[LinkedIn](https://www.linkedin.com/in/carlos-daniel-ribeiro-rocha-3a3791255/)

## Live demo (GitHub Pages)

The app is published at https://CarlosDRRocha.github.io/React-Vite-Tailwind/
via GitHub Actions (`.github/workflows/pages.yml`): every push to `main`
builds with `VITE_BASE_PATH=/React-Vite-Tailwind/` and deploys to Pages.
Routing uses `HashRouter`, so refresh/deep links work on static hosting.
Public API integrations (holidays, sample tasks, quote) work in the demo;
the Java backend section only lists events when `VITE_API_URL` points to a
running API (local development).
