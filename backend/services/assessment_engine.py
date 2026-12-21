
# ==========================================
# CareerMate - AI Career Assessment Engine
# ==========================================

import json

from services.ai_service import generate_ai_json
from services.skill_engine import (
    CAREER_SKILLS,
    analyze_skill_gap
)


def assess_career(
    education: str,
    interests: list[str],
    skills: list[str],
    experience: str = "No professional experience",
    preferred_industries: list[str] | None = None,
    career_goals: str = "",
    qualifications: list[str] | None = None
):
    """
    Generate personalized, industry-wide career recommendations.

    Recommendations are guidance, not guarantees of employment
    or professional eligibility.
    """

    if not isinstance(education, str) or not education.strip():
        raise ValueError("Education information is required.")

    if not isinstance(interests, list):
        interests = []

    if not isinstance(skills, list):
        skills = []

    if not isinstance(preferred_industries, list):
        preferred_industries = []

    if not isinstance(qualifications, list):
        qualifications = []

    interests = [
        str(item).strip()
        for item in interests
        if str(item).strip()
    ]

    skills = [
        str(item).strip()
        for item in skills
        if str(item).strip()
    ]

    preferred_industries = [
        str(item).strip()
        for item in preferred_industries
        if str(item).strip()
    ]

    qualifications = [
        str(item).strip()
        for item in qualifications
        if str(item).strip()
    ]

    if not isinstance(experience, str):
        experience = "Not specified"

    if not isinstance(career_goals, str):
        career_goals = ""

    career_list = list(CAREER_SKILLS.keys())

    prompt = f"""
You are CareerMate, a professional career guidance expert.

Your task is to analyze a person's background and recommend
suitable career paths across different industries.

CANDIDATE PROFILE

Education:
{education}

Interests:
{json.dumps(interests)}

Current Skills:
{json.dumps(skills)}

Experience:
{experience}

Preferred Industries:
{json.dumps(preferred_industries)}

Qualifications and Certifications:
{json.dumps(qualifications)}

Career Goals:
{career_goals}

SUPPORTED CAREERS:
{json.dumps(career_list)}

ASSESSMENT REQUIREMENTS

1. Recommend careers based on education, interests, skills,
   transferable abilities and experience.

2. Consider different industries, not only technology.

3. Recommend careers that may be suitable for students,
   fresh graduates and experienced professionals.

4. Do not recommend a career solely because the candidate
   possesses one matching skill.

5. Consider educational requirements and relevant qualifications.

6. Identify regulated professions that may require additional
   degrees, registration, licenses or professional examinations.

7. Never claim that the candidate is eligible for a regulated
   profession without sufficient evidence.

8. Explain why each career is suitable.

9. Identify existing strengths and missing skills.

10. Recommend practical learning activities and next steps.

11. Match percentages are approximate guidance scores.
    They are NOT job eligibility or employment probabilities.

12. Do not invent degrees, certifications, experience,
    achievements or qualifications.

13. Recommend only careers from the supported careers list.

14. Return between 3 and 5 recommendations where suitable.
    If information is insufficient, clearly explain the uncertainty.

RETURN A VALID JSON OBJECT WITH THIS STRUCTURE:

{{
    "assessment_summary": "A concise profile summary.",
    "candidate_strengths": [
        "A demonstrated strength"
    ],
    "recommended_careers": [
        {{
            "career": "Data Analyst",
            "match_percentage": 75,
            "reason": "Why this career may suit the candidate.",
            "matched_skills": ["Python"],
            "missing_skills": ["SQL"],
            "qualification_considerations": [
                "Relevant education or professional requirements."
            ],
            "recommended_actions": [
                "A practical next step."
            ]
        }}
    ],
    "alternative_industries": [
        "An industry worth exploring"
    ],
    "skill_development_priorities": [
        "A skill to develop"
    ],
    "overall_guidance": "Practical career guidance."
}}

Return JSON only.
"""

    result = generate_ai_json(
        prompt,
        max_completion_tokens=1800
    )

    if not isinstance(result, dict):
        raise ValueError("AI returned an invalid assessment.")

    recommendations = result.get("recommended_careers", [])

    if not isinstance(recommendations, list):
        recommendations = []

    validated_recommendations = []

    for item in recommendations:

        if not isinstance(item, dict):
            continue

        career = item.get("career")

        if career not in CAREER_SKILLS:
            continue

        match = item.get("match_percentage", 0)

        if isinstance(match, bool) or not isinstance(match, (int, float)):
            match = 0

        match = max(0, min(100, round(match)))

        skill_analysis = analyze_skill_gap(career, skills)

        if skill_analysis is None:
            continue

        def safe_list(value):
            if not isinstance(value, list):
                return []

            return [
                str(entry).strip()
                for entry in value
                if isinstance(entry, str) and entry.strip()
            ]

        validated_recommendations.append({
            "career": career,
            "match_percentage": match,
            "reason": str(item.get("reason", "")),
            "matched_skills": skill_analysis["matched_skills"],
            "missing_skills": skill_analysis["missing_skills"],
            "qualification_considerations": safe_list(
                item.get("qualification_considerations", [])
            ),
            "recommended_actions": safe_list(
                item.get("recommended_actions", [])
            )
        })

    validated_recommendations.sort(
        key=lambda item: item["match_percentage"],
        reverse=True
    )

    return {
        "assessment_summary": str(
            result.get("assessment_summary", "")
        ),
        "candidate_strengths": (
            result.get("candidate_strengths", [])
            if isinstance(result.get("candidate_strengths", []), list)
            else []
        ),
        "recommended_careers": validated_recommendations[:5],
        "alternative_industries": (
            result.get("alternative_industries", [])
            if isinstance(result.get("alternative_industries", []), list)
            else []
        ),
        "skill_development_priorities": (
            result.get("skill_development_priorities", [])
            if isinstance(result.get("skill_development_priorities", []), list)
            else []
        ),
        "overall_guidance": str(
            result.get("overall_guidance", "")
        )
    }
