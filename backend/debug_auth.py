#!/usr/bin/env python3
"""Debug script to test the authentication functionality"""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__)))

from sqlmodel import create_engine, Session
from sqlmodel.pool import StaticPool
from src.database import get_session
from src.models.user import User
from src.services.auth import register_user
from src.models.user import UserCreate

def test_register():
    """Test the registration function directly"""
    print("Creating test database...")
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    # Create tables
    from src.models.user import User
    from src.models.task import Task
    from sqlmodel import SQLModel
    SQLModel.metadata.create_all(bind=engine)

    print("Testing registration function...")
    with Session(engine) as session:
        try:
            user_data = UserCreate(
                email="test@example.com",
                password="password123",
                name="Test User"
            )

            result = register_user(user_data, session)
            print(f"Registration successful! User ID: {result.id}")
            print(f"User email: {result.email}")
            return True
        except Exception as e:
            print(f"Error during registration: {e}")
            import traceback
            traceback.print_exc()
            return False

if __name__ == "__main__":
    success = test_register()
    if success:
        print("\nRegistration function works correctly!")
    else:
        print("\nRegistration function has issues!")