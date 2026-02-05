from .database import create_db_and_tables
from .models.user import User
from .models.task import Task

def init_db():
    """
    Initialize the database and create all required tables.
    This should be run when starting the application.
    """
    print("Initializing database...")
    create_db_and_tables()
    print("Database initialized successfully!")

if __name__ == "__main__":
    init_db()