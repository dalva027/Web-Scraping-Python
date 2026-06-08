# Backend — Entry-Level Job Scraper API

FastAPI service that scrapes entry-level Software Engineering and QA job
postings (via [JobSpy](https://github.com/Bunsly/JobSpy)) and persists the
postings you choose to keep in PostgreSQL.

## Stack

- **FastAPI** + **Uvicorn** — web framework / ASGI server
- **python-jobspy** — scrapes Indeed, ZipRecruiter & Google Jobs
- **SQLAlchemy 2.0** + **psycopg2** — ORM & PostgreSQL driver
- **pydantic-settings** — typed configuration

## Prerequisites

- Python 3.11+
- A running PostgreSQL instance

Create the database once:

```sql
CREATE DATABASE jobscraper;
```

## Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Configure your DB connection
Copy-Item .env.example .env
# edit .env -> set DATABASE_URL
```

## Run

```powershell
uvicorn app.main:app --reload --port 8000
```

Tables are created automatically on first start.

- API docs: http://localhost:8000/docs
- Health:   http://localhost:8000/api/health

## Endpoints

| Method | Path                | Purpose                                  |
| ------ | ------------------- | ---------------------------------------- |
| GET    | `/api/search`       | Live scrape. Query params below.         |
| GET    | `/api/saved`        | List saved postings (newest first).      |
| POST   | `/api/saved`        | Save a posting (body = a search result). |
| DELETE | `/api/saved/{id}`   | Delete a saved posting.                  |
| GET    | `/api/presets`      | Title presets the UI offers.             |
| GET    | `/api/health`       | Liveness check.                          |

### `GET /api/search` parameters

| Param            | Type   | Default | Notes                                            |
| ---------------- | ------ | ------- | ------------------------------------------------ |
| `title`          | string | —       | Search term, or a preset key (`software-engineer`, `qa-engineer`). |
| `location`       | string | —       | City, State. Omit for nationwide.                |
| `distance`       | int    | 25      | Search radius in miles (0–200).                  |
| `job_type`       | string | —       | `fulltime` / `parttime` / `internship` / `contract`. |
| `results_wanted` | int    | 25      | Per-board result cap (1–100).                    |
| `is_remote`      | bool   | false   | Remote-only.                                     |
| `hours_old`      | int    | —       | Only postings newer than N hours.                |

## Notes

- Scraping hits live job boards; results vary and boards may rate-limit. If a
  search returns 502, wait a moment and retry, or reduce `results_wanted`.
- For production, replace `init_db()` (auto `create_all`) with Alembic
  migrations.
