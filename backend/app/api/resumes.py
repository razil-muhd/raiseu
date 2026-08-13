from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
)
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.security import get_current_user

from app.models.resume import Resume
from app.models.user import User
from app.models.analysis import Analysis

from app.services.storage_service import upload_resume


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


@router.post("/upload")
async def upload_resume_endpoint(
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
        .filter(
            Resume.user_id == current_user.id
        )
        .order_by(
            Resume.version.desc()
        )
        .first()
    )

    if latest_resume:
        next_version = (
            latest_resume.version + 1
        )
    else:
        next_version = 1

    # Create a unique storage path
    filename = (
        f"user_{current_user.id}_v{next_version}.pdf"
    )

    storage_path = (
        f"user_{current_user.id}/{filename}"
    )

    # Read uploaded PDF into memory
    file_bytes = await file.read()

    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty.",
        )

    # Upload PDF to Supabase Storage
    try:
        upload_resume(
            file_bytes=file_bytes,
            storage_path=storage_path,
            content_type="application/pdf",
        )
    except Exception as exc:
        print(
            "Supabase upload error:",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to upload resume.",
        )

    # Save resume metadata in Neon/PostgreSQL
    resume = Resume(
        user_id=current_user.id,
        version=next_version,
        original_filename=(
            file.filename
            or f"resume_v{next_version}.pdf"
        ),
        file_path=storage_path,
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
        .filter(
            Resume.user_id == current_user.id
        )
        .order_by(
            Resume.version.desc()
        )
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
    # Make sure the resume belongs to the current user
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
        .filter(
            Analysis.resume_id == resume.id
        )
        .order_by(
            Analysis.created_at.desc()
        )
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