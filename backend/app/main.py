import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.v1 import admin, public, interview, auth
from app.core.sql_config import engine, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Interviewer Backend", version="1.0.0")

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(public.router, prefix="/api/v1")
app.include_router(interview.router, prefix="/api/v1")

@app.get("/")
def root():
    return {"message": "AI Interviewer API is operational"}

@app.get("/health")
def health_check():
    return {"status": "ok"}