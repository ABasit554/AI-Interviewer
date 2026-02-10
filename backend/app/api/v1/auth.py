import os
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import Optional
from google.oauth2 import id_token
from google.auth.transport import requests

from ...core import models, security
from ...core.sql_config import get_db

router = APIRouter(prefix="/auth", tags=["Auth"])

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")

class UserSignUp(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    company_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class GoogleAuthRequest(BaseModel):
    token: str

@router.post("/signup")
def signup(user_in: UserSignUp, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pwd = security.get_password_hash(user_in.password)
    
    new_user = models.User(
        email=user_in.email,
        hashed_password=hashed_pwd,
        full_name=user_in.full_name,
        company_name=user_in.company_name
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    token = security.create_access_token(new_user.email)
    return {"access_token": token, "token_type": "bearer"}

@router.post("/login")
def login(user_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == user_in.email).first()
    
    if not user or not security.verify_password(user_in.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = security.create_access_token(user.email)
    return {"access_token": token, "token_type": "bearer"}

@router.post("/google")
def google_auth(data: GoogleAuthRequest, db: Session = Depends(get_db)):
    try:
        idinfo = id_token.verify_oauth2_token(data.token, requests.Request(), GOOGLE_CLIENT_ID)
        email = idinfo['email']
        full_name = idinfo.get('name')
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid Google token")

    user = db.query(models.User).filter(models.User.email == email).first()

    if not user:
        user = models.User(
            email=email,
            full_name=full_name,
            hashed_password="google-auth-no-password",
            company_name="Google Signed User"
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    access_token = security.create_access_token(user.email)
    return {"access_token": access_token, "token_type": "bearer"}