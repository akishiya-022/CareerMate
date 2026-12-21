
from services.skill_engine import CAREER_SKILLS, analyze_skill_gap


# ------------------------------------------
# CAREER LEARNING ORDER
# ------------------------------------------

LEARNING_ORDER = {
    "Data Analyst": [
        "Excel",
        "Statistics",
        "SQL",
        "Python",
        "Power BI",
        "Data Visualization",
        "Data Cleaning",
        "Critical Thinking",
        "Communication",
        "Problem Solving",
    ],

    "Frontend Developer": [
        "HTML",
        "CSS",
        "JavaScript",
        "TypeScript",
        "React",
        "Responsive Design",
        "Git",
        "API Integration",
        "Testing",
        "Problem Solving",
    ],

    "Backend Developer": [
        "Python",
        "SQL",
        "REST APIs",
        "Node.js",
        "Database Design",
        "Authentication",
        "Git",
        "Testing",
        "Docker",
        "Problem Solving",
    ],
}


# ------------------------------------------
# ROADMAP GENERATION
# ------------------------------------------

def generate_roadmap(career: str, current_skills: list[str]):

    if career not in CAREER_SKILLS:
        return None

    analysis = analyze_skill_gap(career, current_skills)

    if analysis is None:
        return None

    missing_skills = analysis["missing_skills"]

    preferred_order = LEARNING_ORDER.get(career, [])

    ordered_missing = [
        skill for skill in preferred_order
        if skill in missing_skills
    ]

    # Add missing skills not covered by the preferred order.
    for skill in missing_skills:
        if skill not in ordered_missing:
            ordered_missing.append(skill)

    roadmap = []

    for index, skill in enumerate(ordered_missing, start=1):

        roadmap.append({
            "step": index,
            "skill": skill,
            "status": "not_started",
            "description": (
                f"Learn the fundamentals of {skill} "
                f"and practise with a small project."
            ),
        })

    return {
        "career": career,
        "current_match_percentage": analysis["match_percentage"],
        "total_steps": len(roadmap),
        "roadmap": roadmap,
    }
