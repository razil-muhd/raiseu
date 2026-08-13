
# --------------------------------------------------
# Check resume sections
# --------------------------------------------------

def check_sections(resume_text):
    resume_lower = resume_text.lower()

    sections = {
        "contact": (
            "email" in resume_lower
            or "phone" in resume_lower
            or "@" in resume_lower
        ),

        "summary": (
            "summary" in resume_lower
            or "objective" in resume_lower
        ),

        "skills": "skills" in resume_lower,

        "experience": (
            "experience" in resume_lower
            or "work experience" in resume_lower
        ),

        "projects": "projects" in resume_lower,

        "education": "education" in resume_lower,
    }

    present_sections = [
        section
        for section, exists in sections.items()
        if exists
    ]

    missing_sections = [
        section
        for section, exists in sections.items()
        if not exists
    ]

    section_score = round(
        len(present_sections) / len(sections) * 100
    )

    return {
        "sections": sections,
        "present_sections": present_sections,
        "missing_sections": missing_sections,
        "section_score": section_score,
    }


def calculate_ats_score(
    skill_match_percentage,
    section_score,
    text_extractable,
    formatting_issues,
    layout_issues,
    image_issues,
):
    # Start with the skill match because job relevance
    # is one of the most important signals.
    score = (
        skill_match_percentage * 0.40
        + section_score * 0.25
    )

    # Text readability
    readability_score = 100 if text_extractable else 0

    score += readability_score * 0.20

    # Formatting and layout
    formatting_score = 100

    formatting_score -= len(formatting_issues) * 10
    formatting_score -= len(layout_issues) * 5
    formatting_score -= len(image_issues) * 5

    formatting_score = max(0, formatting_score)

    score += formatting_score * 0.15

    return round(score)



# --------------------------------------------------
# Main ATS analysis
# --------------------------------------------------


def check_ats(
    resume_text,
    job_description,
    pdf_analysis,
    ai_analysis,
):
    resume_skills = ai_analysis.get("resume_skills", [])
    job_skills = ai_analysis.get("job_skills", [])

    # Normalize skills for comparison
    resume_skills_normalized = {
        skill.strip().lower()
        for skill in resume_skills
        if skill.strip()
    }

    job_skills_normalized = {
        skill.strip().lower()
        for skill in job_skills
        if skill.strip()
    }

    matched_skills = [
        skill
        for skill in job_skills
        if skill.strip().lower() in resume_skills_normalized
    ]

    missing_skills = [
        skill
        for skill in job_skills
        if skill.strip().lower() not in resume_skills_normalized
    ]

    if job_skills:
        skill_match_percentage = round(
            len(matched_skills) / len(job_skills) * 100
        )
    else:
        skill_match_percentage = 0

    section_result = check_sections(resume_text)

    ats_score = calculate_ats_score(
        skill_match_percentage=skill_match_percentage,
        section_score=section_result["section_score"],
        text_extractable=pdf_analysis["text_extractable"],
        formatting_issues=pdf_analysis["readability_issues"],
        layout_issues=pdf_analysis["layout_issues"],
        image_issues=pdf_analysis["image_issues"],
    )

    return {
        "ats_readiness_score": ats_score,

        "resume_skills": resume_skills,
        "job_skills": job_skills,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "skill_match_percentage": skill_match_percentage,

        "section_analysis": section_result,

        "pdf_analysis": pdf_analysis,
    }
