from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from app.core.database import Base


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    resume_id = Column(
        Integer,
        ForeignKey("resumes.id"),
        nullable=False,
    )

    company_name = Column(
        String(200),
        nullable=False,
    )

    job_name = Column(
        String(200),
        nullable=False,
    )

    job_description = Column(
        Text,
        nullable=False,
    )

    ats_readiness_score = Column(
        Integer,
        nullable=False,
    )

    skill_match_percentage = Column(
        Integer,
        nullable=False,
    )

    ats_result = Column(
        JSON,
        nullable=False,
    )

    ai_result = Column(
        JSON,
        nullable=False,
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )

    resume = relationship(
        "Resume",
        back_populates="analyses",
    )