# Entry-Level Job Scraper

A full-stack app that scrapes **entry-level Software Engineering** and **QA
Engineer** job postings, lets you tune the search (job title, location, range,
job type, remote), and saves the postings you want to PostgreSQL.

```
scrappy/
├── backend/    FastAPI + JobSpy + SQLAlchemy/PostgreSQL  (REST API + scraper)
└── frontend/   React + TypeScript + Vite                 (search & saved UI)
```

## How it fits together

1. The **frontend** sends your filters to `GET /api/search`.
2. The **backend** scrapes Indeed / ZipRecruiter / Google Jobs via JobSpy and
   returns normalised postings.
3. You click **Save** on the ones you like → `POST /api/saved` stores them in
   PostgreSQL.
4. The **Saved** tab reads them back from `GET /api/saved`.

## Quick start

Two terminals.

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env     # then edit DATABASE_URL for your PostgreSQL
uvicorn app.main:app --reload --port 8000
```

Requires a PostgreSQL database named `jobscraper` (or whatever you put in
`DATABASE_URL`). Tables are created automatically on startup.

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

See `backend/README.md` and `frontend/README.md` for details.

## Adjustable search parameters

- **Job title** — `Software Engineer` / `QA Engineer` presets, or any custom term
- **Location** + **range** (radius in miles)
- **Job type** — full-time / part-time / internship / contract
- **Remote only**
- **Max results**

## Notes

- Scraping queries live job boards, so results vary and boards can rate-limit.
  Searches may take several seconds.
- Only postings you explicitly save are written to the database.
