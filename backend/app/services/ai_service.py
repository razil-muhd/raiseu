from google import genai
import json

from app.core.config import GEMINI_API_KEY


client = genai.Client(
    api_key=GEMINI_API_KEY
)


def analyze_with_ai(resume, job_description):

    prompt = f"""
You are a professional resume and hiring analyst.

Analyze the candidate's resume against the provided job description.

RESUME:
{resume}

JOB DESCRIPTION:
{job_description}

Your tasks:

1. Extract the technical and professional skills explicitly present in the resume.
2. Extract the skills explicitly required or preferred in the job description.
3. Compare the candidate's skills with the job requirements.
4. Analyze the overall job match.
5. Identify resume strengths.
6. Identify resume weaknesses.
7. Identify missing or weak skills.
8. Provide specific improvements.
9. Provide a short overall summary.

IMPORTANT RULES:

- Do not invent experience, skills, or qualifications.
- Only identify skills that are actually present in the provided text.
- Treat skills as case-insensitive.
- Do not assume that similar technologies are the same skill unless the relationship is explicitly clear.
- Distinguish between required skills and nice-to-have skills when possible.
- Give specific and actionable feedback.
- Return only valid JSON.

Return exactly this JSON structure:

{{
    "resume_skills": [],
    "job_skills": [],
    "overall_job_match": "",
    "resume_strengths": [],
    "resume_weaknesses": [],
    "missing_or_weak_skills": [],
    "specific_improvements": [],
    "overall_summary": ""
}}
"""

    response = client.models.generate_content(
        model="gemini-3.1-flash-lite",
        contents=prompt,
        config={
            "response_mime_type": "application/json"
        }
    )

    return json.loads(response.text)