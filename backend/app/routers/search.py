from fastapi import APIRouter, HTTPException, Query

from ..config import get_settings
from ..schemas import SearchParams, SearchResponse
from ..scraper import search_jobs

router = APIRouter(prefix="/api", tags=["search"])


@router.get("/search", response_model=SearchResponse)
def search(
    title: str = Query(..., description="Job title / search term, or a preset key."),
    location: str | None = Query(None, description="City, state, or leave blank."),
    distance: int = Query(25, ge=0, le=200, description="Search radius in miles."),
    job_type: str | None = Query(None, description="fulltime | parttime | internship | contract"),
    results_wanted: int | None = Query(None, ge=1, le=100),
    is_remote: bool = Query(False),
    hours_old: int | None = Query(None, ge=1),
) -> SearchResponse:
    settings = get_settings()
    params = SearchParams(
        title=title,
        location=location,
        distance=distance,
        job_type=job_type,
        results_wanted=results_wanted or settings.default_results_wanted,
        is_remote=is_remote,
        hours_old=hours_old,
    )
    try:
        results = search_jobs(params)
    except Exception as exc:  # noqa: BLE001 - surface scraper failures to the client
        raise HTTPException(status_code=502, detail=f"Job search failed: {exc}") from exc

    return SearchResponse(count=len(results), results=results)
