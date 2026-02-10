import os
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime, timedelta, timezone
from jose import jwt
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from fastapi.templating import Jinja2Templates

from ...core.sql_config import get_db
from ...core import models, security
from ...schemas.job import JobCreate, JobResponse, JobUpdate
from ...schemas.candidate import CandidateCreate, CandidateResponse
from ...core.database import db_service

router = APIRouter(prefix="/admin", tags=["Admin"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/login")

conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_FROM=os.getenv("MAIL_FROM"),
    MAIL_PORT=int(os.getenv("MAIL_PORT", 587)),
    MAIL_SERVER=os.getenv("MAIL_SERVER"),
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True
)

templates = Jinja2Templates(directory="app/templates")

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, security.SECRET_KEY, algorithms=[security.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid session")
    except Exception:
        raise HTTPException(status_code=401, detail="Session expired or invalid")
        
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

async def send_interview_email(email_to: str, candidate_name: str, job_title: str, interview_url: str, admin: models.User):
    template = templates.get_template("interview_invite.html")
    html_content = template.render(
        candidate_name=candidate_name,
        admin_name=admin.full_name,
        company_name=admin.company_name,
        job_title=job_title,
        interview_url=interview_url
    )
    
    message = MessageSchema(
        subject=f"Interview Invitation: {job_title} at {admin.company_name}",
        recipients=[email_to],
        body=html_content,
        subtype=MessageType.html,
        headers={"Reply-To": admin.email}
    )
    
    fm = FastMail(conf)
    await fm.send_message(message)

@router.get("/stats")
async def get_dashboard_stats(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    now = datetime.now(timezone.utc)
    start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    last_month_end = start_of_month - timedelta(seconds=1)
    start_of_last_month = last_month_end.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    candidate_query = db.query(models.Candidate).join(models.Job).filter(models.Job.owner_id == current_user.id)
    total_candidates = candidate_query.count()
    new_this_month = candidate_query.filter(models.Candidate.created_at >= start_of_month).count()
    new_last_month = candidate_query.filter(models.Candidate.created_at >= start_of_last_month, models.Candidate.created_at < start_of_month).count()

    if new_last_month == 0:
        c_change, c_trend = (f"{new_this_month * 100}%", "up") if new_this_month > 0 else ("0%", "up")
    else:
        perc = ((new_this_month - new_last_month) / new_last_month) * 100
        c_change, c_trend = f"{abs(round(perc))}%", "up" if perc >= 0 else "down"

    job_query = db.query(models.Job).filter(models.Job.owner_id == current_user.id)
    active_jobs = job_query.filter(models.Job.is_active == True).count()
    prev_active_jobs = job_query.filter(models.Job.is_active == True, models.Job.created_at < start_of_month).count()
    job_diff = active_jobs - prev_active_jobs

    completed_count = candidate_query.filter(models.Candidate.status.in_(['Completed', 'Hired', 'Rejected', 'Waitlist'])).count()
    hired_count = candidate_query.filter(models.Candidate.status == 'Hired').count()
    
    return {
        "total_candidates": {"value": total_candidates, "change": c_change, "trend": c_trend},
        "active_jobs": {"value": active_jobs, "change": str(abs(job_diff)), "trend": "up" if job_diff >= 0 else "down"},
        "interviews_completed": {"value": completed_count, "change": "0%", "trend": "up"},
        "offer_rate": {"value": f"{round((hired_count/completed_count*100)) if completed_count > 0 else 0}%", "change": "0%", "trend": "up"}
    }

@router.get("/jobs", response_model=List[JobResponse])
async def get_jobs(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    results = db.query(models.Job, func.count(models.Candidate.id).label('candidate_count')).outerjoin(models.Candidate, models.Job.id == models.Candidate.job_id).filter(models.Job.owner_id == current_user.id).group_by(models.Job.id).order_by(models.Job.created_at.desc()).all()
    output = []
    for job, count in results:
        job.candidate_count = count
        output.append(job)
    return output

@router.post("/jobs", response_model=JobResponse)
async def create_job(job_in: JobCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    new_job = models.Job(**job_in.model_dump(), owner_id=current_user.id)
    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    try:
        context = f"ROLE: {new_job.title}\nDESC: {new_job.description}"
        db_service.upsert_job_description(str(new_job.id), context)
    except: pass
    return new_job

@router.patch("/jobs/{job_id}", response_model=JobResponse)
async def update_job(job_id: str, job_update: JobUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    job = db.query(models.Job).filter(models.Job.id == job_id, models.Job.owner_id == current_user.id).first()
    if not job: raise HTTPException(status_code=404, detail="Access denied")
    for k, v in job_update.model_dump(exclude_unset=True).items():
        setattr(job, k, v)
    db.commit()
    db.refresh(job)
    return job

@router.delete("/jobs/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(job_id: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    job = db.query(models.Job).filter(models.Job.id == job_id, models.Job.owner_id == current_user.id).first()
    if not job: raise HTTPException(status_code=404, detail="Access denied")
    db.delete(job)
    db.commit()
    return None

@router.post("/jobs/{job_id}/candidates", response_model=CandidateResponse)
async def invite_candidate(
    job_id: str, 
    cin: CandidateCreate, 
    background_tasks: BackgroundTasks, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(get_current_user)
):
    
    job = db.query(models.Job).filter(models.Job.id == job_id, models.Job.owner_id == current_user.id).first()
    if not job: 
        raise HTTPException(status_code=404, detail="Job not found or access denied")
    
    
    existing_c = db.query(models.Candidate).filter(
        models.Candidate.job_id == job_id, 
        models.Candidate.email == cin.email
    ).first()

    if existing_c:
        
        existing_c.name = cin.name
        new_c = existing_c
    else:
        
        new_c = models.Candidate(name=cin.name, email=cin.email, job_id=job_id, status="Pending")
        db.add(new_c)
    
    db.commit()
    db.refresh(new_c)
    
    
    interview_link = f"http://localhost:5173/interview?job_id={job_id}&candidate_id={new_c.id}"
    background_tasks.add_task(send_interview_email, new_c.email, new_c.name, job.title, interview_link, current_user)
    
    return new_c
    job = db.query(models.Job).filter(models.Job.id == job_id, models.Job.owner_id == current_user.id).first()
    if not job: raise HTTPException(status_code=404, detail="Job not found or access denied")
    new_c = models.Candidate(name=cin.name, email=cin.email, job_id=job_id, status="Pending")
    db.add(new_c)
    db.commit()
    db.refresh(new_c)
    interview_link = f"http://localhost:5173/interview?job_id={job_id}&candidate_id={new_c.id}"
    background_tasks.add_task(send_interview_email, new_c.email, new_c.name, job.title, interview_link, current_user)
    return new_c

@router.get("/candidates", response_model=List[CandidateResponse])
async def get_all_candidates(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Candidate).join(models.Job).filter(models.Job.owner_id == current_user.id).order_by(models.Candidate.created_at.desc()).all()

@router.get("/candidates/{id}", response_model=CandidateResponse)
async def get_candidate(id: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    c = db.query(models.Candidate).join(models.Job).filter(models.Candidate.id == id, models.Job.owner_id == current_user.id).first()
    if not c: raise HTTPException(status_code=404)
    return c

@router.patch("/candidates/{id}", response_model=CandidateResponse)
async def update_candidate(id: str, data: dict, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    c = db.query(models.Candidate).join(models.Job).filter(models.Candidate.id == id, models.Job.owner_id == current_user.id).first()
    if not c: raise HTTPException(status_code=404)
    if "status" in data: c.status = data["status"]
    db.commit()
    db.refresh(c)
    return c

@router.get("/analytics/overview")
async def get_analytics_overview(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    
    candidate_query = db.query(models.Candidate).join(models.Job).filter(models.Job.owner_id == current_user.id)
    
    funnel = {
        "Pending": candidate_query.filter(models.Candidate.status == "Pending").count(),
        "In Progress": candidate_query.filter(models.Candidate.status == "In Progress").count(),
        "Completed": candidate_query.filter(models.Candidate.status == "Completed").count(),
        "Hired": candidate_query.filter(models.Candidate.status == "Hired").count(),
        "Rejected": candidate_query.filter(models.Candidate.status == "Rejected").count()
    }

    
    avg_score = db.query(func.avg(models.Candidate.ai_score))        .join(models.Job).filter(models.Job.owner_id == current_user.id).scalar() or 0

    
    
    trends = db.query(
        func.to_char(models.Candidate.created_at, 'Mon').label('month'),
        func.count(models.Candidate.id).label('count')
    ).join(models.Job).filter(models.Job.owner_id == current_user.id)    .group_by('month').all()

    return {
        "funnel": funnel,
        "average_score": round(float(avg_score), 1),
        "trends": [{"month": t.month, "count": t.count} for t in trends]
    }