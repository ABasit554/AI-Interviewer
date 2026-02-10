from pydantic import BaseModel, ConfigDict
from datetime import datetime
from uuid import UUID
from typing import Optional

class JobBase(BaseModel):
    title: str
    description: str
    type: Optional[str] = "Full-time"
    location: Optional[str] = "Remote"

class JobCreate(JobBase):
    pass

class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    type: Optional[str] = None
    location: Optional[str] = None
    is_active: Optional[bool] = None

class JobResponse(JobBase):
    id: UUID
    created_at: datetime
    is_active: bool
    candidate_count: int = 0

    model_config = ConfigDict(from_attributes=True)