# Frontend — Entry-Level Job Scraper

React + TypeScript + Vite UI for searching and saving job postings.

## Stack

- **React 18** + **TypeScript**
- **Vite 6** — dev server & build tooling

## Setup

```powershell
cd frontend
npm install
```

## Run

```powershell
npm run dev
```

Opens on http://localhost:5173. The dev server proxies `/api/*` to the backend
at `http://localhost:8000` (see `vite.config.ts`), so start the backend first.

## Build

```powershell
npm run build      # type-check + production bundle into dist/
npm run preview    # serve the built bundle locally
```

## What it does

- **Search tab** — a filter sidebar (job title preset or custom title,
  location, range slider, job type, result count, remote-only) plus a results
  grid. Each result links out to the posting and has a **Save** button.
- **Saved tab** — postings you saved, loaded from the backend; remove any with
  one click.

All UI state talks to the backend through `src/api.ts`.
