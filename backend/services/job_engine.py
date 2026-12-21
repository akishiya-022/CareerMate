
from services.skill_engine import analyze_skill_gap


def recommend_jobs(career, current_skills):
    """
    Recommend career-aligned job roles using the shared skill database.
    """

    analysis = analyze_skill_gap(career, current_skills)

    if analysis is None:
        return []

    return [
        {
            "title": career,
            "matched_skills": analysis["matched_skills"],
            "missing_skills": analysis["missing_skills"],
            "match_percentage": analysis["match_percentage"],
        }
    ]
