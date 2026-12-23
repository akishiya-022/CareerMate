
import json

from mcp.server import MCPServer

from services.skill_engine import (
    analyze_skill_gap,
    get_available_careers as fetch_available_careers,
)

from services.roadmap_engine import generate_roadmap
from services.job_engine import recommend_jobs


# CREATE CAREERMATE MCP SERVER

mcp = MCPServer("CareerMate")


# 1. HEALTH CHECK

@mcp.tool()
def careermate_health() -> str:
    """Check whether the CareerMate MCP server is working."""

    return json.dumps({
        "status": "healthy",
        "application": "CareerMate"
    })


# 2. AVAILABLE CAREERS

@mcp.tool()
def get_available_careers() -> str:
    """Get the list of careers supported by CareerMate."""

    result = fetch_available_careers()

    return json.dumps(
        result,
        ensure_ascii=False,
        default=str
    )


# 3. SKILL GAP ANALYSIS

@mcp.tool()
def analyze_skill_gap_tool(
    career: str,
    current_skills: list[str] | None = None
) -> str:
    """Analyze missing skills for a selected career."""

    result = analyze_skill_gap(
        career,
        current_skills or []
    )

    if result is None:
        return json.dumps({
            "error": "Career not found."
        })

    return json.dumps(
        result,
        ensure_ascii=False,
        default=str
    )


# 4. LEARNING ROADMAP

@mcp.tool()
def generate_learning_roadmap(
    career: str,
    current_skills: list[str] | None = None
) -> str:
    """Generate a learning roadmap for a selected career."""

    result = generate_roadmap(
        career,
        current_skills or []
    )

    if result is None:
        return json.dumps({
            "error": "Career not found."
        })

    return json.dumps(
        result,
        ensure_ascii=False,
        default=str
    )


# 5. JOB RECOMMENDATIONS

@mcp.tool()
def recommend_career_jobs(
    career: str,
    current_skills: list[str] | None = None
) -> str:
    """Recommend jobs based on career and current skills."""

    result = recommend_jobs(
        career,
        current_skills or []
    )

    return json.dumps(
        result,
        ensure_ascii=False,
        default=str
    )
