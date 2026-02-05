"""
Main FastAPI application for the Task Management API

This module sets up the FastAPI application, configures middleware,
and includes the API routes for tasks and authentication.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
from datetime import datetime

# Load environment variables from .env
load_dotenv()

# Add current directory to Python path to resolve imports
import sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Import routers - use absolute imports for direct execution
from routes.tasks import router as tasks_router
from routes.auth import router as auth_router

app = FastAPI(
    title="Task Management API",
    description="Backend API for managing tasks with JWT authentication",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, set specific frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(tasks_router, prefix="/api", tags=["tasks"])
app.include_router(auth_router, prefix="/api", tags=["auth"])

@app.get("/")
def read_root():
    """
    Root endpoint to check if the API is running.

    Returns:
        dict: A simple message indicating the API is running.
    """
    return {"message": "Task Management API is running!"}


@app.get("/health")
def health_check():
    """
    Health check endpoint to verify API status.

    Returns:
        dict: Health status of the API.
    """
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# Only for direct run (not needed if using uvicorn -m)
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
