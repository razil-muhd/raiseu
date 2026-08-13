import os
import shutil

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.security import get_current_user
from app.models.resume import Resume
from app.models.user import User
from app.models.analysis import Analysis



router = APIRouter(
    prefix="/resumes",
    tags=["Resumes"],
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


UPLOAD_DIR = "uploads/resumes"


@router.post("/upload")
def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Only PDF files are allowed
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed",
        )

    # Find the user's latest resume version
    latest_resume = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.version.desc())
        .first()
    )

    if latest_resume:
        next_version = latest_resume.version + 1
    else:
        next_version = 1

    # Make sure upload directory exists
    os.makedirs(UPLOAD_DIR, exist_ok=True)

    filename = (
        f"user_{current_user.id}_v{next_version}.pdf"
    )

    file_path = os.path.join(
        UPLOAD_DIR,
        filename,
    )

    # Save PDF to disk
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Save resume information in database
    resume = Resume(
        user_id=current_user.id,
        version=next_version,
        original_filename=file.filename,
        file_path=file_path,
    )

    db.add(resume)
    db.commit()
    db.refresh(resume)

    return {
        "message": "Resume uploaded successfully",
        "resume": {
            "id": resume.id,
            "version": resume.version,
            "original_filename": resume.original_filename,
            "created_at": resume.created_at,
        },
    }


@router.get("")
def get_resumes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resumes = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.version.desc())
        .all()
    )

    return {
        "resumes": [
            {
                "id": resume.id,
                "version": resume.version,
                "original_filename": resume.original_filename,
                "created_at": resume.created_at,
            }
            for resume in resumes
        ]
    }

@router.get("/{resume_id}/analyses")
def get_resume_analyses(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = (
        db.query(Resume)
        .filter(
            Resume.id == resume_id,
            Resume.user_id == current_user.id,
        )
        .first()
    )

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="Resume not found",
        )

    analyses = (
        db.query(Analysis)
        .filter(Analysis.resume_id == resume.id)
        .order_by(Analysis.created_at.desc())
        .all()
    )

    return {
        "resume": {
            "id": resume.id,
            "version": resume.version,
        },
        "analyses": [
            {
                "id": analysis.id,
                "company_name": analysis.company_name,
                "job_name": analysis.job_name,
                "created_at": analysis.created_at,
            }
            for analysis in analyses
        ],
    }