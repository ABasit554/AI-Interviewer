import uuid
import datetime
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Float, JSON, Boolean
from sqlalchemy.dialects.postgresql import UUID
from .sql_config import Base
from sqlalchemy.orm import relationship

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    company_name = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    jobs = relationship("Job", back_populates="owner")

class Job(Base):
    __tablename__ = "jobs"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    type = Column(String(100), default="Full-time")
    location = Column(String(255), default="Remote")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    owner = relationship("User", back_populates="jobs")
    candidates = relationship("Candidate", back_populates="job", cascade="all, delete-orphan")

class Candidate(Base):
    __tablename__ = "candidates"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id = Column(UUID(as_uuid=True), ForeignKey("jobs.id"))
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=False, index=True, nullable=False)
    
    contact = Column(String(50), nullable=True)
    linkedin = Column(String(255), nullable=True)
    additional_info = Column(Text, nullable=True)
    
    status = Column(String(50), default="Pending")
    ai_score = Column(Float, default=0.0)
    interview_json = Column(JSON, nullable=True)
    recording_url = Column(String(512), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    
    job = relationship("Job", back_populates="candidates")