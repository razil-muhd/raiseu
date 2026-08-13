from fastapi import APIRouter, Depends, Form, HTTPException
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.security import get_current_user

from app.models.user import User
from app.models.resume import Resume
from app.models.analysis import Analysis

from app.services.ai_service import analyze_with_ai
from app.services.ats_service import check_ats
from app.services.pdf_service import analyze_pdf
from app.services.storage_service import download_resume

import pymupdf
import tempfile
import os


router = APIRouter()


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@router.post("/analyze")
async def analyze_resume(
    resume_id: int = Form(...),
    company_name: str = Form(...),
    job_name: str = Form(...),
    job_description: str = Form(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Find the selected resume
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

    # Download the PDF from Supabase Storage
    try:
        file_bytes = download_resume(
            resume.file_path
        )
    except Exception as exc:
        print(
            "Supabase download error:",
            exc,
        )

        raise HTTPException(
            status_code=404,
            detail="Resume file not found",
        )

    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="Resume file is empty",
        )

    # Extract resume text
    try:
        pdf = pymupdf.open(
            stream=file_bytes,
            filetype="pdf",
        )

        resume_text = ""

        for page in pdf:
            resume_text += page.get_text()

        pdf.close()

    except Exception as exc:
        print(
            "PDF extraction error:",
            exc,
        )

        raise HTTPException(
            status_code=400,
            detail="Unable to read the resume PDF",
        )

    # Create temporary PDF for PDF analysis
    temp_pdf_path = None

    with tempfile.NamedTemporaryFile(
        delete=False,
        suffix=".pdf",
    ) as temp_file:

        temp_file.write(file_bytes)
        temp_pdf_path = temp_file.name

    try:
        # PDF analysis
        pdf_analysis = analyze_pdf(
            temp_pdf_path
        )

        # AI analysis
        ai_result = analyze_with_ai(
            resume_text,
            job_description,
        )

        # ATS analysis
        ats_result = check_ats(
            resume_text,
            job_description,
            pdf_analysis,
            ai_result,
        )

        # Save analysis to database
        analysis = Analysis(
            resume_id=resume.id,
            company_name=company_name,
            job_name=job_name,
            job_description=job_description,
            ats_readiness_score=(
                ats_result[
                    "ats_readiness_score"
                ]
            ),
            skill_match_percentage=(
                ats_result[
                    "skill_match_percentage"
                ]
            ),
            ats_result=ats_result,
            ai_result=ai_result,
        )

        db.add(analysis)
        db.commit()
        db.refresh(analysis)

        return {
            "message": "Resume analyzed successfully",
            "analysis_id": analysis.id,
            "resume": {
                "id": resume.id,
                "version": resume.version,
            },
            "company_name": company_name,
            "job_name": job_name,
            "ats_analysis": ats_result,
            "ai_analysis": ai_result,
        }

    finally:
        # Remove only the temporary local analysis file
        if (
            temp_pdf_path
            and os.path.exists(temp_pdf_path)
        ):
            os.remove(temp_pdf_path)


@router.get("/analyses/{analysis_id}")
def get_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    analysis = (
        db.query(Analysis)
        .join(Analysis.resume)
        .filter(
            Analysis.id == analysis_id,
            Analysis.resume.has(
                user_id=current_user.id
            ),
        )
        .first()
    )

    if not analysis:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found",
        )

    return {
        "id": analysis.id,
        "resume": {
            "id": analysis.resume.id,
            "version": analysis.resume.version,
            "original_filename": (
                analysis.resume.original_filename
            ),
        },
        "company_name": analysis.company_name,
        "job_name": analysis.job_name,
        "job_description": (
            analysis.job_description
        ),
        "ats_readiness_score": (
            analysis.ats_readiness_score
        ),
        "skill_match_percentage": (
            analysis.skill_match_percentage
        ),
        "ats_analysis": analysis.ats_result,
        "ai_analysis": analysis.ai_result,
        "created_at": analysis.created_at,
    }