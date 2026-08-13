from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.analysis import router as analysis_router
from app.api.auth import router as auth_router

from app.core.database import Base, engine

from app.models.user import User
from app.models.resume import Resume

from app.api.resumes import router as resumes_router

from app.models.analysis import Analysis


app = FastAPI()


# Create database tables
Base.metadata.create_all(bind=engine)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:3000",
    "https://raiseu.vercel.app",
],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Resume AI Backend is running"
    }


# API routes
app.include_router(analysis_router)
app.include_router(auth_router)
app.include_router(resumes_router)