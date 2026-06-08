"""Job-board scraping powered by python-jobspy.

JobSpy aggregates results from Indeed, LinkedIn, ZipRecruiter, Glassdoor and
Google Jobs. We wrap it so the rest of the app deals only with `JobPosting`
objects and never touches pandas / scraper internals.
"""

from __future__ import annotations

import math
from datetime import date

import pandas as pd
from jobspy import scrape_jobs

from .schemas import JOB_PRESETS, JobPosting, SearchParams

# Boards that accept a `distance` (radius) and are reliable without auth.
DEFAULT_SITES = ["indeed", "zip_recruiter", "google"]


def _clean(value) -> str | None:
    """Normalise a pandas cell into a trimmed string or None."""
    if value is None:
        return None
    if isinstance(value, float) and math.isnan(value):
        return None
    text = str(value).strip()
    if not text or text.lower() in {"nan", "none", "nat"}:
        return None
    return text


def _num(value) -> float | None:
    if value is None:
        return None
    try:
        num = float(value)
    except (TypeError, ValueError):
        return None
    return None if math.isnan(num) else num


def _date(value) -> date | None:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return None
    try:
        ts = pd.to_datetime(value, errors="coerce")
    except (ValueError, TypeError):
        return None
    if ts is None or pd.isna(ts):
        return None
    return ts.date()


def _bool(value) -> bool | None:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return None
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in {"true", "1", "yes"}


def _row_to_posting(row: pd.Series) -> JobPosting | None:
    job_url = _clean(row.get("job_url"))
    title = _clean(row.get("title"))
    if not job_url or not title:
        return None
    return JobPosting(
        source_id=_clean(row.get("id")),
        site=_clean(row.get("site")),
        job_url=job_url,
        title=title,
        company=_clean(row.get("company")),
        location=_clean(row.get("location")),
        job_type=_clean(row.get("job_type")),
        is_remote=_bool(row.get("is_remote")),
        description=_clean(row.get("description")),
        min_amount=_num(row.get("min_amount")),
        max_amount=_num(row.get("max_amount")),
        currency=_clean(row.get("currency")),
        salary_interval=_clean(row.get("interval")),
        date_posted=_date(row.get("date_posted")),
    )


def search_jobs(params: SearchParams) -> list[JobPosting]:
    """Run a live scrape and return normalised postings."""
    search_term = JOB_PRESETS.get(params.title, params.title)

    df = scrape_jobs(
        site_name=DEFAULT_SITES,
        search_term=search_term,
        location=params.location or None,
        distance=params.distance,
        job_type=params.job_type or None,
        is_remote=params.is_remote,
        results_wanted=params.results_wanted,
        hours_old=params.hours_old,
        country_indeed="usa",
        description_format="markdown",
        verbose=0,
    )

    if df is None or df.empty:
        return []

    postings: list[JobPosting] = []
    seen: set[str] = set()
    for _, row in df.iterrows():
        posting = _row_to_posting(row)
        if posting and posting.job_url not in seen:
            seen.add(posting.job_url)
            postings.append(posting)
    return postings
