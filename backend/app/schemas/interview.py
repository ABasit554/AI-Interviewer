from pydantic import BaseModel
from typing import Optional

class StartRequest(BaseModel):
    job_id: str
    candidate_name: str

class ChatRequest(BaseModel):
    thread_id: str
    message: str

class InterviewResponse(BaseModel):
    thread_id: str
    reply: str
    phase: str