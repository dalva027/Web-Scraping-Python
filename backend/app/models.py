from datetime import date, datetime

from sqlalchemy import DateTime, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


class SavedJob(Base):
    """A job posting the user has chosen to save."""

    __tablename__ = "saved_jobs"
    __table_args__ = (UniqueConstraint("job_url", name="uq_saved_jobs_job_url"),)

    id: Mapped[int] = mapped_column(primary_key=True)

    # Identity / source
    source_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    site: Mapped[str | None] = mapped_column(String(64), nullable=True)
    job_url: Mapped[str] = mapped_column(String(1024), nullable=False)

    # Core posting fields
    title: Mapped[str] = mapped_column(String(512), nullable=False)
    company: Mapped[str | None] = mapped_column(String(512), nullable=True)
    location: Mapped[str | None] = mapped_column(String(512), nullable=True)
    job_type: Mapped[str | None] = mapped_column(String(128), nullable=True)
    is_remote: Mapped[bool | None] = mapped_column(nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Compensation
    min_amount: Mapped[float | None] = mapped_column(nullable=True)
    max_amount: Mapped[float | None] = mapped_column(nullable=True)
    currency: Mapped[str | None] = mapped_column(String(16), nullable=True)
    salary_interval: Mapped[str | None] = mapped_column(String(32), nullable=True)

    date_posted: Mapped[date | None] = mapped_column(nullable=True)
    saved_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
