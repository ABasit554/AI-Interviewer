from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import datetime
import shutil
import os
import json
from pathlib import Path

from ...core.sql_config import get_db
from ...core import models

from ...core.grading import grade_interview 

router = APIRouter(prefix="/public", tags=["Public"])


UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)



@router.get("/jobs/{job_id}")
def get_public_job(job_id: str, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"title": job.title}

@router.patch("/candidates/{candidate_id}/start")
async def start_candidate_session(candidate_id: str, data: dict, db: Session = Depends(get_db)):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    candidate.contact = data.get('contact')
    candidate.linkedin = data.get('linkedin')
    candidate.additional_info = data.get('additionalInfo')
    candidate.status = "In Progress"
    candidate.started_at = datetime.utcnow()
    
    db.commit()
    return {"status": "success", "candidate_id": str(candidate.id)}


@router.post("/candidates/{candidate_id}/complete")
async def complete_candidate_session(
    candidate_id: str, 
    video: UploadFile = File(None), 
    transcript: str = Form(...),  
    db: Session = Depends(get_db)
):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    print(f"Processing completion for {candidate.name}...")

    
    if video:
        file_extension = video.filename.split(".")[-1]
        file_name = f"{candidate_id}.{file_extension}"
        file_path = UPLOAD_DIR / file_name
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(video.file, buffer)
        
        
        candidate.recording_url = f"http://localhost:8000/uploads/{file_name}"
        print(f"Video saved to {file_path}")

    
    try:
        transcript_data = json.loads(transcript)
        candidate.interview_json = transcript_data
        
        
        
        job_title = candidate.job.title if candidate.job else "Generic Role"
        
        
        grading_result = await grade_interview(job_title, transcript_data)
        
        candidate.ai_score = grading_result.get("score", 0)
        
        
        if candidate.interview_json:
             candidate.interview_json.append({
                 "role": "system", 
                 "content": f"### AI FEEDBACK ###\nScore: {candidate.ai_score}\nFeedback: {grading_result.get('feedback')}"
             })
             
    except Exception as e:
        print(f"Error processing transcript/grading: {e}")

    
    candidate.status = "Completed"
    candidate.completed_at = datetime.utcnow()
    
    db.commit()
    return {"status": "success", "score": candidate.ai_score}