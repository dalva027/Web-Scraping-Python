from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class JobPosting(BaseModel):
    """A single job posting returned from a live search (not yet saved)."""

    source_id: str | None = None
    site: str | None = None
    job_url: str
    title: str
    company: str | None = None
    location: str | None = None
    job_type: str | None = None
    is_remote: bool | None = None
    description: str | None = None
    min_amount: float | None = None
    max_amount: float | None = None
    currency: str | None = None
    salary_interval: str | None = None
    date_posted: date | None = None


class SearchResponse(BaseModel):
    count: int
    results: list[JobPosting]


class SavedJobCreate(JobPosting):
    """Payload to save a posting — identical shape to a search result."""


class SavedJobRead(JobPosting):
    model_config = ConfigDict(from_attributes=True)

    id: int
    saved_at: datetime


# Job-title presets surfaced to the frontend, mapped to broad search terms.
JOB_PRESETS: dict[str, str] = {
    "software-engineer": "entry level software engineer",
    "qa-engineer": "entry level quality assurance engineer",
}


class SearchParams(BaseModel):
    title: str = Field(..., description="Job title / search term, or a preset key.")
    location: str | None = Field(None, description="City, state, or 'Remote'.")
    distance: int = Field(25, ge=0, le=200, description="Search radius in miles.")
    job_type: str | None = Field(None, description="fulltime | parttime | internship | contract")
    results_wanted: int = Field(25, ge=1, le=100)
    is_remote: bool = False
    hours_old: int | None = Field(None, ge=1, description="Only postings newer than N hours.")
