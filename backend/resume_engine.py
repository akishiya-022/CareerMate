
from io import BytesIO
import json
import urllib.request
import urllib.error

from pypdf import PdfReader


# FAST LOCAL AI MODEL
OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "qwen2.5:1.5b"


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


def get_ai_analysis(resume_text, extracted_skills):

    prompt = f"""
You are CareerMate, a professional resume reviewer and career advisor.

Analyze this candidate's resume and provide practical, honest advice.

RESUME:
{resume_text}

DETECTED SKILLS:
{json.dumps(extracted_skills)}

Return ONLY valid JSON using this exact structure:

{{
    "resume_score": 70,
    "score_explanation": "Short explanation of the score.",
    "professional_summary": "A professional summary based only on the resume.",
    "strengths": [
        "A demonstrated strength"
    ],
    "job_recommendations": [
        {{
            "job_title": "Python Developer",
            "match_percentage": 75,
            "why_match": "Reason for the match.",
            "missing_skills": ["Docker"],
            "recommended_level": "Entry Level"
        }}
    ],
    "skill_gaps": [
        {{
            "skill": "SQL",
            "priority": "High",
            "reason": "Why this skill matters."
        }}
    ],
    "career_improvements": [
        {{
            "area": "Technical Skills",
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
- Base everything on the actual resume.
- Never invent degrees, experience or certifications.
- Recommend realistic jobs.
- Match percentages are estimates, not job guarantees.
- Identify missing skills honestly.
- Do not assume the candidate is a fresher or experienced.
- Keep every recommendation short and useful.
- Return valid JSON only. No Markdown.
"""

    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
        "format": "json",
        "keep_alive": "10m",
        "options": {
            "temperature": 0.1,
            "num_predict": 700,
            "num_ctx": 4096,
            "top_p": 0.8
        }
    }

    request = urllib.request.Request(
        OLLAMA_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urllib.request.urlopen(request, timeout=240) as response:
            result = json.loads(response.read().decode("utf-8"))

        ai_text = result.get("response", "").strip()

        if not ai_text:
            raise ValueError("The AI returned an empty response.")

        analysis = json.loads(ai_text)

        return analysis

    except urllib.error.HTTPError as error:
        error_details = error.read().decode("utf-8", errors="ignore")
        raise ValueError(
            f"Ollama error ({error.code}): {error_details[:300]}"
        ) from error

    except urllib.error.URLError as error:
        raise ValueError(
            "Cannot connect to Ollama. Make sure Ollama is running."
        ) from error

    except json.JSONDecodeError as error:
        raise ValueError(
            "AI returned invalid JSON. Please try analyzing again."
        ) from error

    except TimeoutError as error:
        raise ValueError(
            "Resume analysis timed out. Please try again."
        ) from error


def analyze_resume(file_content: bytes):

    try:
        pdf = PdfReader(BytesIO(file_content))

        extracted_text = ""

        for page in pdf.pages:
            extracted_text += (page.extract_text() or "") + "\n"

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

    # Limit input size to reduce AI processing time.
    resume_for_ai = extracted_text[:5000]

    # Generate personalized AI career analysis.
    ai_analysis = get_ai_analysis(
        resume_for_ai,
        matched_skills
    )

    return {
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
