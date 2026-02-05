from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import API routers
from .api.auth import router as auth_router
from .api.tasks import router as tasks_router
from .api.health import router as health_router

app = FastAPI(title="Todo App API", version="1.0.0")

# CORS middleware - in production, configure origins properly
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # Next.js default
        "http://localhost:3001",  # Next.js alternate
        "http://127.0.0.1:3000",  # Alternative localhost
        "http://127.0.0.1:3001",  # Alternative localhost
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    # Additional headers for auth
    allow_headers=["*"],
    # Expose headers for frontend
    expose_headers=["Access-Control-Allow-Origin", "Authorization"]
)

# Include routers
app.include_router(auth_router, prefix="/auth", tags=["auth"])
app.include_router(tasks_router, prefix="/tasks", tags=["tasks"])
app.include_router(health_router, prefix="/health", tags=["health"])

@app.get("/")
def read_root():
    return {"message": "Todo App API is running!"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)