import os
import hmac
import logging
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from matcher import match_mentors_engine
from roadmap import generate_career_roadmap
from gap_analyzer import analyze_resume_gap
from moderator import moderate_content
from skillbot import answer_skillbot_chat

load_dotenv()
logger = logging.getLogger("skillswap-ai")

AI_INTERNAL_SECRET = os.getenv("AI_INTERNAL_SECRET", "")
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5000,http://127.0.0.1:5000,http://localhost:5173").split(",")
    if o.strip()
]

app = FastAPI(
    title="SkillSwap AI Microservice",
    description="Multi-factor mentor matching, adaptive career roadmaps, resume NLP gap analysis, text moderation, and SkillBot advisor",
    version="1.0.0"
)

# Restricted CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-AI-Internal-Secret"],
)


def verify_internal_secret(x_ai_internal_secret: Optional[str] = Header(default=None)):
    """Require shared internal secret when configured via AI_INTERNAL_SECRET."""
    if not AI_INTERNAL_SECRET:
        return
    if not x_ai_internal_secret or not hmac.compare_digest(x_ai_internal_secret, AI_INTERNAL_SECRET):
        raise HTTPException(status_code=401, detail="Unauthorized internal service request")

# Pydantic Request Models
class HealthResponse(BaseModel):
    status: str
    service: str
    version: str

class MatchRequest(BaseModel):
    learner_profile: Dict[str, Any] = Field(..., description="Learner requirements, target skills, level, max credits")
    mentors: List[Dict[str, Any]] = Field(..., description="List of active mentor candidates from database")

class RoadmapRequest(BaseModel):
    target_role: str = Field(..., description="Target role name (e.g. Full-Stack, AI Engineer)")
    current_level: str = Field(default="beginner", description="beginner, intermediate, or advanced")
    timeframe_months: int = Field(default=6, description="Target timeline in months")

class ResumeGapRequest(BaseModel):
    target_role: str = Field(..., description="Target role name")
    resume_text: str = Field(..., description="Plain text or parsed resume contents")

class ModerationRequest(BaseModel):
    text: str = Field(..., description="Text content to be inspected")

class SkillbotChatRequest(BaseModel):
    query: str = Field(..., description="User query for SkillBot")
    history: Optional[List[Dict[str, str]]] = Field(default=None, description="Recent conversation messages")

@app.get("/health", response_model=HealthResponse)
def health_check():
    return HealthResponse(
        status="healthy",
        service="SkillSwap AI Microservice",
        version="1.0.0"
    )

@app.get("/")
def root():
    return {
        "name": "SkillSwap AI Service API",
        "docs_url": "/docs",
        "status": "online",
        "endpoints": [
            "/health",
            "/api/ai/match-mentors",
            "/api/ai/career-roadmap",
            "/api/ai/resume-gap-analysis",
            "/api/ai/moderate-content",
            "/api/ai/skillbot-chat"
        ]
    }

@app.post("/api/ai/match-mentors", dependencies=[Depends(verify_internal_secret)])
def match_mentors(req: MatchRequest):
    try:
        results = match_mentors_engine(req.learner_profile, req.mentors)
        return {
            "success": True,
            "total_matches": len(results),
            "matches": results
        }
    except Exception:
        logger.exception("Matching calculation error")
        raise HTTPException(status_code=500, detail="Matching calculation error")

@app.post("/api/ai/career-roadmap", dependencies=[Depends(verify_internal_secret)])
def create_roadmap(req: RoadmapRequest):
    try:
        roadmap = generate_career_roadmap(req.target_role, req.current_level, req.timeframe_months)
        return {
            "success": True,
            "roadmap": roadmap
        }
    except Exception:
        logger.exception("Roadmap generation error")
        raise HTTPException(status_code=500, detail="Roadmap generation error")

@app.post("/api/ai/resume-gap-analysis", dependencies=[Depends(verify_internal_secret)])
def analyze_resume(req: ResumeGapRequest):
    try:
        analysis = analyze_resume_gap(req.target_role, req.resume_text)
        return {
            "success": True,
            "analysis": analysis
        }
    except Exception:
        logger.exception("Resume gap analysis error")
        raise HTTPException(status_code=500, detail="Resume gap analysis error")

@app.post("/api/ai/moderate-content", dependencies=[Depends(verify_internal_secret)])
def moderate(req: ModerationRequest):
    try:
        moderation_result = moderate_content(req.text)
        return {
            "success": True,
            "moderation": moderation_result
        }
    except Exception:
        logger.exception("Content moderation error")
        raise HTTPException(status_code=500, detail="Content moderation error")

@app.post("/api/ai/skillbot-chat", dependencies=[Depends(verify_internal_secret)])
def chat_bot(req: SkillbotChatRequest):
    try:
        bot_response = answer_skillbot_chat(req.query, req.history)
        return {
            "success": True,
            "data": bot_response
        }
    except Exception:
        logger.exception("SkillBot chat error")
        raise HTTPException(status_code=500, detail="SkillBot chat error")

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
