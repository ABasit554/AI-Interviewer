from pydantic import BaseModel, ConfigDict, EmailStr
from datetime import datetime
from uuid import UUID
from typing import Optional, Any
from .job import JobResponse

class CandidateBase(BaseModel):
    name: str
    email: EmailStr

class CandidateCreate(CandidateBase):
    pass

class CandidateResponse(CandidateBase):
    id: UUID
    job_id: UUID
    status: str
    created_at: datetime
    contact: Optional[str] = None
    linkedin: Optional[str] = None
    additional_info: Optional[str] = None
    ai_score: Optional[float] = 0.0
    interview_json: Optional[Any] = None  
    recording_url: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    job: Optional[JobResponse] = None

    model_config = ConfigDict(from_attributes=True)