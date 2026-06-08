from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import SavedJob
from ..schemas import SavedJobCreate, SavedJobRead

router = APIRouter(prefix="/api/saved", tags=["saved"])


@router.get("", response_model=list[SavedJobRead])
def list_saved(db: Session = Depends(get_db)) -> list[SavedJob]:
    stmt = select(SavedJob).order_by(SavedJob.saved_at.desc())
    return list(db.scalars(stmt).all())


@router.post("", response_model=SavedJobRead, status_code=status.HTTP_201_CREATED)
def save_job(payload: SavedJobCreate, db: Session = Depends(get_db)) -> SavedJob:
    existing = db.scalar(select(SavedJob).where(SavedJob.job_url == payload.job_url))
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Job already saved.")

    job = SavedJob(**payload.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_saved(job_id: int, db: Session = Depends(get_db)) -> None:
    job = db.get(SavedJob, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved job not found.")
    db.delete(job)
    db.commit()
