from sqlmodel import create_engine, Session
from sqlalchemy import event
from typing import Generator
from .models.user import User  # noqa: F401
from .models.task import Task  # noqa: F401
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database URL from environment
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost/dbname")

# Create engine
engine = create_engine(DATABASE_URL, echo=True)

def create_db_and_tables():
    """Create database tables"""
    from .models.user import User
    from .models.task import Task

    # Import all models to ensure they're registered with SQLModel
    from .models.user import User  # noqa: F401
    from .models.task import Task  # noqa: F401

    # Create all tables
    from sqlmodel import SQLModel
    SQLModel.metadata.create_all(engine)

def get_session() -> Generator[Session, None, None]:
    """Get database session"""
    with Session(engine) as session:
        yield session