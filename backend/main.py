
import os
import hmac
from contextlib import asynccontextmanager
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from starlette.responses import JSONResponse

load_dotenv()

from mcp.server.transport_security import TransportSecuritySettings
from mcp_server import mcp

from services.job_engine import recommend_jobs
from services.skill_engine import analyze_skill_gap, get_available_careers
from services.roadmap_engine import generate_roadmap
from services.resume_engine import analyze_resume

from services.interview_engine import (
    get_interview_questions,
    generate_multiple_choice_questions,
    evaluate_answer,
)

from services.ai_service import generate_ai_response
from services.assessment_engine import assess_career

from services.conversational_interview_engine import (
    start_conversational_interview,
    continue_conversational_interview,
)


# --------------------------------------------------
# MCP AUTHENTICATION MIDDLEWARE
# --------------------------------------------------

class MCPBearerAuthMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        expected_token = os.getenv("MCP_AUTH_TOKEN")

        if not expected_token:
            response = JSONResponse(
                status_code=503,
                content={"detail": "MCP authentication is not configured."},
            )
            await response(scope, receive, send)
            return

        headers = dict(scope.get("headers", []))
        auth_header = headers.get(b"authorization", b"").decode()

        if not auth_header.startswith("Bearer "):
            response = JSONResponse(
                status_code=401,
                content={"detail": "Missing or invalid authorization token."},
            )
            await response(scope, receive, send)
            return

        provided_token = auth_header.replace("Bearer ", "", 1)

        if not hmac.compare_digest(provided_token, expected_token):
            response = JSONResponse(
                status_code=401,
                content={"detail": "Invalid authorization token."},
            )
            await response(scope, receive, send)
            return

        await self.app(scope, receive, send)


# --------------------------------------------------
# MCP TRANSPORT SECURITY CONFIGURATION
# --------------------------------------------------

# Keep this configuration separate from mcp.settings.
# The installed MCP version does not support assigning
# transport_security directly to mcp.settings.
mcp_transport_security = TransportSecuritySettings(
    enable_dns_rebinding_protection=True,
    allowed_hosts=[
        "127.0.0.1:8000",
        "localhost:8000",
        "127.0.0.1:*",
        "localhost:*",
        "careermate-1.onrender.com",
        "careermate-1.onrender.com:*",
        "careermate-rwgg.onrender.com",
        "careermate-rwgg.onrender.com:*",
    ],
)


# --------------------------------------------------
# APPLICATION LIFESPAN
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with mcp.session_manager.run():
        yield


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="CareerMate API",
    description="AI-powered career guidance and interview preparation platform",
    version="2.2.0",
    lifespan=lifespan,
)


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------



app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://careermate-pqb2.netlify.app",
        "https://career-mate-ha647sydo-akishiya022-5133s-projects.vercel.app",
        "https://career-mate-livid.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class AssessmentRequest(BaseModel):
    answers: dict


class SkillGapRequest(BaseModel):
    career: str
    current_skills: list[str]


class RoadmapRequest(BaseModel):
    career: str
    skills: list[str] = Field(default_factory=list)


class InterviewRequest(BaseModel):
    career: str
    difficulty: str = "Beginner"
    count: int = 5


class MCQRequest(BaseModel):
    career: str
    difficulty: str = "Beginner"
    count: int = 5


class EvaluateRequest(BaseModel):
    question: str
    answer: str
    career: Optional[str] = None


class ChatRequest(BaseModel):
    message: str
    history: Optional[list[dict]] = None


class JobRequest(BaseModel):
    career: str
    skills: list[str] = Field(default_factory=list)


class ConversationStartRequest(BaseModel):
    career: str = Field(min_length=1, max_length=150)
    difficulty: str = "Beginner"
    experience: str = Field(min_length=1, max_length=150)


class ConversationContinueRequest(BaseModel):
    career: str = Field(min_length=1, max_length=150)
    difficulty: str = "Beginner"
    experience: str = Field(min_length=1, max_length=150)
    answer: str = Field(min_length=1, max_length=4000)
    history: list[dict[str, str]] = Field(default_factory=list)
    question_number: int = Field(ge=1, le=10)
    max_questions: int = Field(default=5, ge=1, le=10)


# --------------------------------------------------
# BASIC ROUTES
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to CareerMate API",
        "version": "2.2.0",
        "status": "running",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


# --------------------------------------------------
# CAREER ASSESSMENT
# --------------------------------------------------


@app.post("/assessment")
def career_assessment(request: AssessmentRequest):
    try:
        answers = request.answers

        # Collect all answers without restricting natural language.
        interests = [
            answers.get("interests", ""),
            answers.get("preferred_work_style", ""),
            answers.get("work_environment", "")
        ]

        skills = [
            answers.get("strongest_skills", "")
        ]

        career_goals = answers.get("career_goal", "")

        # Generate AI career analysis.
        result = assess_career(
            education="Not provided in this assessment",
            interests=interests,
            skills=skills,
            experience="Not specified",
            preferred_industries=[],
            career_goals=career_goals,
            qualifications=[]
        )

        return {
            "status": "success",
            "career_analysis": result
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# --------------------------------------------------
# CAREER LIST
# --------------------------------------------------

@app.get("/careers")
def available_careers():
    try:
        return get_available_careers()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --------------------------------------------------
# SKILL GAP ANALYSIS
# --------------------------------------------------

@app.post("/skill-gap")
def skill_gap(request: SkillGapRequest):
    try:
        return analyze_skill_gap(
            request.career,
            request.current_skills,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --------------------------------------------------
# LEARNING ROADMAP
# --------------------------------------------------


@app.post("/roadmap")
def roadmap(request: RoadmapRequest):
    try:
        result = generate_roadmap(
            request.career,
            request.skills
        )

        if result is None:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported career: {request.career}"
            )

        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# --------------------------------------------------
# RESUME ANALYSIS
# --------------------------------------------------


@app.post("/resume/analyze")
async def resume_analysis(file: UploadFile = File(...)):
    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty.",
            )

        return analyze_resume(
            contents,
            file.filename or "resume",
        )

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e),
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e),
        )



# --------------------------------------------------
# EXISTING INTERVIEW QUESTIONS
# --------------------------------------------------

@app.post("/interview/questions")
def interview_questions(request: InterviewRequest):
    try:
        return get_interview_questions(
            request.career,
            request.difficulty,
            request.count,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --------------------------------------------------
# MULTIPLE CHOICE INTERVIEW
# --------------------------------------------------

@app.post("/interview/multiple-choice")
def multiple_choice_interview(request: MCQRequest):
    try:
        return generate_multiple_choice_questions(
            request.career,
            request.difficulty,
            request.count,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --------------------------------------------------
# INTERVIEW EVALUATION
# --------------------------------------------------

@app.post("/interview/evaluate")
def interview_evaluation(request: EvaluateRequest):
    try:
        return evaluate_answer(
            request.question,
            request.answer,
            request.career,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --------------------------------------------------
# CONVERSATIONAL INTERVIEW - START
# --------------------------------------------------

@app.post("/interview/conversation/start")
def start_conversation(request: ConversationStartRequest):
    try:
        return start_conversational_interview(
            career=request.career,
            difficulty=request.difficulty,
            experience=request.experience,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --------------------------------------------------
# CONVERSATIONAL INTERVIEW - CONTINUE
# --------------------------------------------------

@app.post("/interview/conversation/continue")
def continue_conversation(request: ConversationContinueRequest):
    try:
        return continue_conversational_interview(
            career=request.career,
            difficulty=request.difficulty,
            experience=request.experience,
            answer=request.answer,
            history=request.history,
            question_number=request.question_number,
            max_questions=request.max_questions,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --------------------------------------------------
# AI CHAT
# --------------------------------------------------

@app.post("/chat")
def chat(request: ChatRequest):
    try:
        return {
            "response": generate_ai_response(
                request.message,
                request.history,
            )
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --------------------------------------------------
# JOB RECOMMENDATIONS
# --------------------------------------------------

@app.post("/jobs/recommend")
def job_recommendations(request: JobRequest):
    try:
        return recommend_jobs(
            request.career,
            request.skills,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --------------------------------------------------
# MCP SERVER - KEEP AT THE END
# --------------------------------------------------

mcp_http_app = mcp.streamable_http_app(
    transport_security=mcp_transport_security
)

app.mount(
    "/",
    MCPBearerAuthMiddleware(mcp_http_app),
)
