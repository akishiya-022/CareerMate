
import os
import hmac
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from starlette.responses import JSONResponse

# Load environment variables before importing the MCP server.
load_dotenv()

from mcp.server.transport_security import TransportSecuritySettings
from mcp_server import mcp

from services.job_engine import recommend_jobs
from services.skill_engine import analyze_skill_gap, get_available_careers
from services.roadmap_engine import generate_roadmap
from services.resume_engine import analyze_resume
from services.interview_engine import get_interview_questions, evaluate_answer
from services.ai_service import generate_ai_response
from services.assessment_engine import assess_career


# MCP AUTHENTICATION

MCP_AUTH_TOKEN = os.getenv("MCP_AUTH_TOKEN")


class MCPBearerAuthMiddleware:
    """Protect the MCP endpoint using a Bearer token."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):

        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        if not MCP_AUTH_TOKEN:
            response = JSONResponse(
                status_code=503,
                content={"detail": "MCP authentication is not configured."}
            )
            await response(scope, receive, send)
            return

        authorization = None

        for name, value in scope.get("headers", []):
            if name.lower() == b"authorization":
                authorization = value.decode("latin-1")
                break

        expected = f"Bearer {MCP_AUTH_TOKEN}"

        if (
            authorization is None
            or not hmac.compare_digest(authorization, expected)
        ):
            response = JSONResponse(
                status_code=401,
                content={"detail": "Unauthorized. Valid Bearer token required."}
            )
            await response(scope, receive, send)
            return

        await self.app(scope, receive, send)


# MCP SERVER CONFIGURATION

mcp_http_app = mcp.streamable_http_app(
    transport_security=TransportSecuritySettings(
        allowed_hosts=[
            "127.0.0.1:8000",
            "localhost:8000",
            "127.0.0.1:*",
            "localhost:*",
            "careermate-1.onrender.com",
            "careermate-1.onrender.com:*"
        ]
    )
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with mcp.session_manager.run():
        yield


# FASTAPI APPLICATION

app = FastAPI(
    title="CareerMate API",
    description="Backend API for the CareerMate AI Career Guide",
    version="2.0.0",
    lifespan=lifespan
)


# CORS CONFIGURATION

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://careermate-pqb2.netlify.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# REQUEST MODELS

class AssessmentRequest(BaseModel):
    answers: list[str] = Field(min_length=5, max_length=5)


class SkillGapRequest(BaseModel):
    career: str
    current_skills: list[str] = Field(default_factory=list)


class RoadmapRequest(BaseModel):
    career: str
    current_skills: list[str] = Field(default_factory=list)


class InterviewEvaluationRequest(BaseModel):
    career: str
    question: str
    answer: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[dict[str, str]] = Field(default_factory=list)


class JobRecommendationRequest(BaseModel):
    career: str
    current_skills: list[str] = Field(default_factory=list)


# HOME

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


# CAREER ASSESSMENT

@app.post("/assessment")
def submit_assessment(request: AssessmentRequest):

    if any(not answer.strip() for answer in request.answers):
        raise HTTPException(
            status_code=400,
            detail="All five assessment answers are required."
        )

    try:
        result = assess_career(
            education=request.answers[0],
            interests=request.answers[1:3],
            skills=[request.answers[3]],
            experience=request.answers[4]
        )

        return {
            "status": "success",
            "answers_received": len(request.answers),
            "career_analysis": result
        }

    except (ValueError, RuntimeError) as error:
        raise HTTPException(status_code=503, detail=str(error))


# AVAILABLE CAREERS

@app.get("/careers")
def available_careers():
    careers = get_available_careers()

    return {
        "total_careers": len(careers),
        "careers": careers
    }


# SKILL GAP

@app.post("/skill-gap")
def skill_gap_analysis(request: SkillGapRequest):

    result = analyze_skill_gap(
        request.career,
        request.current_skills
    )

    if result is None:
        raise HTTPException(status_code=404, detail="Career not found.")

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
        raise HTTPException(status_code=404, detail="Career not found.")

    return {
        "status": "success",
        "learning_plan": result
    }


# RESUME ANALYZER

@app.post("/resume/analyze")
async def resume_analysis(file: UploadFile = File(...)):

    try:
        if file.content_type != "application/pdf":
            raise HTTPException(
                status_code=400,
                detail="Please upload a PDF file."
            )

        file_content = await file.read(5 * 1024 * 1024 + 1)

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

        result = analyze_resume(file_content)

        return {
            "status": "success",
            "resume_analysis": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    finally:
        await file.close()


# MOCK INTERVIEW - QUESTIONS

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


# MOCK INTERVIEW - EVALUATION

@app.post("/interview/evaluate")
def interview_evaluation(request: InterviewEvaluationRequest):

    if not request.question.strip() or not request.answer.strip():
        raise HTTPException(
            status_code=400,
            detail="Interview question and answer cannot be empty."
        )

    result = evaluate_answer(
        career=request.career,
        question=request.question,
        answer=request.answer
    )

    return {
        "status": "success",
        "career": request.career,
        "question": request.question,
        "evaluation": result
    }


# AI CHAT - GROQ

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
            "model": "openai/gpt-oss-20b"
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except RuntimeError:
        raise HTTPException(
            status_code=503,
            detail="CareerMate AI is temporarily unavailable. Please try again."
        )


# JOB RECOMMENDATIONS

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


# MOUNT PROTECTED MCP SERVER
# Keep this AFTER all existing API routes.

app.mount(
    "/",
    MCPBearerAuthMiddleware(mcp_http_app)
)
