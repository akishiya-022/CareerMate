
from services.skill_engine import CAREER_SKILLS, analyze_skill_gap


def generate_roadmap(career: str, current_skills: list[str]):
    """
    Generate a learning roadmap for any career supported
    by the CareerMate skill engine.
    """

    if not isinstance(career, str):
        return None

    career = career.strip()

    if career not in CAREER_SKILLS:
        return None

    if not isinstance(current_skills, (list, tuple, set)):
        current_skills = []

    analysis = analyze_skill_gap(career, current_skills)

    if analysis is None:
        return None

    missing_skills = analysis["missing_skills"]

    roadmap = []

    for index, skill in enumerate(missing_skills, start=1):
        roadmap.append({
            "step": index,
            "skill": skill,
            "status": "not_started",
            "description": (
                f"Learn the fundamentals of {skill} "
                "and practise with a small project."
            )
        })

    return {
        "career": career,
        "current_match_percentage": analysis["match_percentage"],
        "total_steps": len(roadmap),
        "roadmap": roadmap
    }
