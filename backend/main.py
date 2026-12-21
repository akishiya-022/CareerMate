from job_engine import recommend_jobs
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from skill_engine import analyze_skill_gap, get_available_careers
from roadmap_engine import generate_roadmap
from resume_engine import analyze_resume
from interview_engine import get_interview_questions, evaluate_answer
from ai_service import generate_ai_response


app = FastAPI(
    title="CareerMate API",
    description="Backend API for the CareerMate AI Career Guide",
    version="1.4.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# REQUEST MODELS

class AssessmentRequest(BaseModel):
    answers: list[str] = Field(min_length=5, max_length=5)


class SkillGapRequest(BaseModel):
    career: str
    current_skills: list[str]


class RoadmapRequest(BaseModel):
    career: str
    current_skills: list[str]


class InterviewEvaluationRequest(BaseModel):
    career: str
    question: str
    answer: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[dict[str, str]] = Field(default_factory=list)


# HOME ENDPOINT

@app.get("/")
def home():
    return {
        "message": "Welcome to CareerMate API!",
        "status": "Backend is running"
    }


# HEALTH CHECK

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "CareerMate"
    }


# CAREER PROFILES

career_profiles = {
    "Software Developer": {
        "keywords": [
            "coding", "programming", "software", "python",
            "java", "javascript", "technology",
            "develop", "problem solving", "logical"
        ],
        "description": "Build websites, applications and software systems."
    },

    "Data Analyst": {
        "keywords": [
            "data", "analysis", "analytics", "statistics",
            "mathematics", "excel", "numbers", "research",
            "patterns", "sql"
        ],
        "description": "Analyse information and discover useful insights."
    },

    "UI/UX Designer": {
        "keywords": [
            "design", "creative", "creativity", "drawing",
            "art", "visual", "user experience", "interface",
            "figma", "designing"
        ],
        "description": "Design attractive and user-friendly digital experiences."
    },

    "Cybersecurity Analyst": {
        "keywords": [
            "security", "cybersecurity", "hacking", "network",
            "protection", "privacy", "ethical hacking",
            "computer security", "investigation"
        ],
        "description": "Protect computer systems, networks and information."
    },

    "Product Manager": {
        "keywords": [
            "leadership", "management", "planning",
            "communication", "business", "teamwork",
            "organizing", "strategy", "organising"
        ],
        "description": "Plan products and coordinate teams to achieve goals."
    }
}


def recommend_careers(answers):
    combined_answers = " ".join(answers).lower()

    results = []

    for career, profile in career_profiles.items():
        matched_keywords = [
            keyword for keyword in profile["keywords"]
            if keyword in combined_answers
        ]

        results.append({
            "career": career,
            "score": len(matched_keywords),
            "description": profile["description"],
            "matched_interests": matched_keywords
        })

    results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    recommendations = results[:3]

    if recommendations[0]["score"] == 0:
        message = "Please provide more specific interests or skills."
    else:
        message = "Career recommendations generated successfully!"

    return {
        "message": message,
        "recommendations": recommendations
    }


# CAREER ASSESSMENT

@app.post("/assessment")
def submit_assessment(request: AssessmentRequest):

    answered_count = sum(
        1 for answer in request.answers if answer.strip()
    )

    recommendations = recommend_careers(request.answers)

    return {
        "status": "success",
        "answers_received": answered_count,
        "career_analysis": recommendations
    }


# AVAILABLE CAREERS

@app.get("/careers")
def available_careers():
    careers = get_available_careers()

    return {
        "total_careers": len(careers),
        "careers": careers
    }


# SKILL GAP ANALYSIS

@app.post("/skill-gap")
def skill_gap_analysis(request: SkillGapRequest):

    result = analyze_skill_gap(
        request.career,
        request.current_skills
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Career not found."
        )

    return {
        "status": "success",
        "skill_analysis": result
    }


# LEARNING ROADMAP

@app.post("/roadmap")
def create_learning_roadmap(request: RoadmapRequest):

    result = generate_roadmap(
        request.career,
        request.current_skills
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Career not found."
        )

    return {
        "status": "success",
        "learning_plan": result
    }


# RESUME ANALYZER

@app.post("/resume/analyze")
async def resume_analysis(file: UploadFile = File(...)):

    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file."
        )

    file_content = await file.read()

    if not file_content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(file_content) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must be less than 5 MB."
        )

    try:
        result = analyze_resume(file_content)

        return {
            "status": "success",
            "resume_analysis": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
    finally:
        await file.close()


# MOCK INTERVIEW - GET QUESTIONS

@app.get("/interview/questions")
def interview_questions(career: str, difficulty: str = "All"):

    questions = get_interview_questions(career, difficulty)

    if questions is None:
        raise HTTPException(
            status_code=404,
            detail="Career or difficulty level not found."
        )

    return {
        "status": "success",
        "career": career,
        "difficulty": difficulty,
        "total_questions": len(questions),
        "questions": questions
    }


# MOCK INTERVIEW - EVALUATE ANSWER

@app.post("/interview/evaluate")
def interview_evaluation(request: InterviewEvaluationRequest):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Interview question cannot be empty."
        )

    result = evaluate_answer(request.answer)

    return {
        "status": "success",
        "career": request.career,
        "question": request.question,
        "evaluation": result
    }


# AI CAREER CHAT - QWEN THROUGH OLLAMA

@app.post("/chat")
def career_chat(request: ChatRequest):

    for item in request.history:
        if item.get("role") not in ["user", "assistant"]:
            raise HTTPException(
                status_code=400,
                detail="Chat history contains an invalid role."
            )

        if not item.get("content", "").strip():
            raise HTTPException(
                status_code=400,
                detail="Chat history contains an empty message."
            )

    try:
        reply = generate_ai_response(
            message=request.message,
            history=request.history
        )

        return {
            "status": "success",
            "reply": reply,
            "model": "qwen2.5:1.5b"
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )
class JobRecommendationRequest(BaseModel):
    career: str
    current_skills: list[str] = []


@app.post("/jobs/recommend")
def get_job_recommendations(request: JobRecommendationRequest):
    recommendations = recommend_jobs(
        request.career,
        request.current_skills
    )

    return {
        "career": request.career,
        "recommendations": recommendations
    }