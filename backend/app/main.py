from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .database import init_db
from .routers import saved, search
from .schemas import JOB_PRESETS


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup. For production, swap this for Alembic migrations.
    init_db()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Entry-Level Job Scraper API",
        description="Search and save entry-level software engineering and QA job postings.",
        version="1.0.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(search.router)
    app.include_router(saved.router)

    @app.get("/api/health", tags=["meta"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/presets", tags=["meta"])
    def presets() -> dict[str, str]:
        """Job-title presets the frontend offers as quick picks."""
        return JOB_PRESETS

    return app


app = create_app()
