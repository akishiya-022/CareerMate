
from io import BytesIO

from pypdf import PdfReader

from services.ai_service import generate_ai_json


# ------------------------------------------
# RESUME SKILL DETECTION
# ------------------------------------------

SKILL_KEYWORDS = [
    "Python", "Java", "JavaScript", "TypeScript",
    "React", "Node.js", "HTML", "CSS",
    "C++", "C#", "SQL", "MongoDB",
    "Excel", "Power BI", "Tableau",
    "Machine Learning", "Artificial Intelligence",
    "Data Analysis", "Statistics",
    "FastAPI", "Django", "Flask",
    "Git", "GitHub", "Docker",
    "AWS", "Azure", "Linux",
    "Cybersecurity", "Networking",
    "Figma", "UI/UX Design",
    "Communication", "Leadership",
    "Problem Solving", "Project Management"
]


# ------------------------------------------
# AI RESUME ANALYSIS
# ------------------------------------------

def get_ai_analysis(resume_text, extracted_skills):

    prompt = f"""
You are CareerMate, a professional resume reviewer and
industry-independent career advisor.

Analyze the candidate's resume honestly and provide practical advice.

RESUME:
{resume_text}

DETECTED SKILLS:
{extracted_skills}

Return ONLY a valid JSON object using this exact structure:

{{
    "resume_score": 70,
    "score_explanation": "Short explanation of the score.",
    "professional_summary": "A professional summary based only on the resume.",
    "strengths": [
        "A demonstrated strength"
    ],
    "job_recommendations": [
        {{
            "job_title": "Relevant job title",
            "match_percentage": 75,
            "why_match": "Reason for the estimated match.",
            "missing_skills": ["Relevant missing skill"],
            "recommended_level": "Entry Level"
        }}
    ],
    "skill_gaps": [
        {{
            "skill": "Relevant skill",
            "priority": "High",
            "reason": "Why this skill matters."
        }}
    ],
    "career_improvements": [
        {{
            "area": "Relevant area",
            "suggestion": "What to improve."
        }}
    ],
    "resume_improvements": [
        {{
            "section": "Projects",
            "issue": "What is missing or weak.",
            "recommendation": "How to improve it."
        }}
    ],
    "recommended_projects": [
        {{
            "project": "Project name",
            "description": "What to build."
        }}
    ],
    "career_roadmap": [
        {{
            "period": "Days 1-30",
            "tasks": ["Learn one important skill."]
        }},
        {{
            "period": "Days 31-60",
            "tasks": ["Build a practical project."]
        }},
        {{
            "period": "Days 61-90",
            "tasks": ["Prepare portfolio and interview."]
        }}
    ]
}}

RULES:

- Base all conclusions on the actual resume.
- Support all industries, not only IT.
- Never invent degrees, experience, skills, certifications or licenses.
- Never assume the candidate is a fresher or experienced.
- Consider education, transferable skills and demonstrated experience.
- Respect regulated-profession qualification and licensing requirements.
- Recommend realistic career options.
- Match percentages are estimates, not eligibility decisions or job guarantees.
- Do not recommend a regulated role as immediately eligible without
  sufficient evidence of the required qualifications.
- Identify missing skills honestly.
- Keep recommendations practical and concise.
- Use empty arrays when no reliable recommendation can be made.
- Return valid JSON only. No Markdown.
"""

    return generate_ai_json(
        prompt,
        max_completion_tokens=1800
    )


# ------------------------------------------
# PDF RESUME ANALYSIS
# ------------------------------------------

def analyze_resume(
    file_content: bytes,
    filename: str = "resume.pdf"
):

    if not isinstance(file_content, bytes) or not file_content:
        raise ValueError("Invalid or empty resume file.")

    if not isinstance(filename, str) or not filename.strip():
        filename = "resume.pdf"

    try:
        pdf = PdfReader(BytesIO(file_content))

        if pdf.is_encrypted:
            raise ValueError(
                "Password-protected PDFs are not supported."
            )

        extracted_text = ""

        for page in pdf.pages:
            extracted_text += (
                (page.extract_text() or "") + "\n"
            )

    except ValueError:
        raise

    except Exception as error:
        raise ValueError(
            "Unable to read this PDF file."
        ) from error

    if not extracted_text.strip():
        raise ValueError(
            "No readable text found. Please upload a text-based PDF."
        )

    text_lower = extracted_text.lower()

    matched_skills = []

    for skill in SKILL_KEYWORDS:
        if skill.lower() in text_lower:
            matched_skills.append(skill)

    word_count = len(extracted_text.split())

    resume_for_ai = extracted_text[:5000]

    ai_analysis = get_ai_analysis(
        resume_for_ai,
        matched_skills
    )

    return {
        "filename": filename,
        "file_type": "PDF",
        "word_count": word_count,
        "extracted_text": extracted_text[:5000],
        "total_skills_found": len(matched_skills),
        "extracted_skills": matched_skills,
        "summary": (
            f"Your resume contains approximately {word_count} words "
            f"and {len(matched_skills)} recognized skills."
        ),
        "ai_analysis": ai_analysis
    }
