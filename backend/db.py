from sqlmodel import create_engine, Session
from sqlalchemy.pool import QueuePool
from typing import Generator
import os
from dotenv import load_dotenv

load_dotenv()

# Database URL for Neon Serverless PostgreSQL
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost/dbname")

# Create engine with appropriate settings for Neon Serverless
engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=5,
    max_overflow=10,
    pool_pre_ping=True,  # Verify connections before use
    pool_recycle=300,    # Recycle connections after 5 minutes
)

def get_session() -> Generator[Session, None, None]:
    """Dependency to get a database session"""
    with Session(engine) as session:
        yield session

# Alias for dependency injection
SessionDep = Generator[Session, None, None]