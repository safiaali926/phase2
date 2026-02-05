from sqlmodel import SQLModel
from db import engine
from models import User, Task

def create_tables():
    """Create all database tables"""
    print("Creating database tables...")

    # Create all tables defined in the models
    SQLModel.metadata.create_all(engine)

    print("Database tables created successfully!")

if __name__ == "__main__":
    create_tables()