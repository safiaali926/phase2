import pytest
from fastapi.testclient import TestClient
from sqlmodel import create_engine, Session
from sqlmodel.pool import StaticPool
from unittest.mock import patch
import sys
import os

# Add the backend/src to the path so we can import our modules
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from backend.src.main import app
from backend.src.database import get_session
from backend.src.models.user import User

# Create test database engine
@pytest.fixture(name="engine")
def fixture_engine():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    return engine

# Override the database session for tests
@pytest.fixture(name="session")
def fixture_session(engine):
    # Create tables
    from backend.src.models.user import User  # Import here to ensure tables are created
    from backend.src.models.task import Task

    from sqlmodel import SQLModel
    SQLModel.metadata.create_all(bind=engine)

    with Session(engine) as session:
        yield session

@pytest.fixture(name="client")
def fixture_client(session):
    def get_session_override():
        return session

    app.dependency_overrides[get_session] = get_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()


def test_registration_flow(client: TestClient):
    """Test the user registration flow."""
    # Register a new user
    response = client.post(
        "/auth/register",
        json={
            "email": "test@example.com",
            "password": "SecurePassword123!",
            "name": "Test User"
        }
    )

    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["user"]["email"] == "test@example.com"
    assert data["user"]["name"] == "Test User"
    assert "token" in data
    assert len(data["token"]) > 0  # JWT token should not be empty


def test_login_flow(client: TestClient):
    """Test the user login flow."""
    # First register a user
    register_response = client.post(
        "/auth/register",
        json={
            "email": "login@example.com",
            "password": "SecurePassword123!",
            "name": "Login User"
        }
    )

    assert register_response.status_code == 200

    # Then try to log in with the same credentials
    login_response = client.post(
        "/auth/login",
        json={
            "email": "login@example.com",
            "password": "SecurePassword123!"
        }
    )

    assert login_response.status_code == 200
    data = login_response.json()
    assert data["success"] is True
    assert data["user"]["email"] == "login@example.com"
    assert data["user"]["name"] == "Login User"
    assert "token" in data
    assert len(data["token"]) > 0  # JWT token should not be empty


def test_invalid_login(client: TestClient):
    """Test login with invalid credentials."""
    # Try to login with non-existent user
    response = client.post(
        "/auth/login",
        json={
            "email": "nonexistent@example.com",
            "password": "wrongpassword"
        }
    )

    assert response.status_code == 401
    data = response.json()
    assert "Invalid credentials" in data["detail"]


def test_duplicate_registration(client: TestClient):
    """Test registering a user with an existing email."""
    # Register the first user
    client.post(
        "/auth/register",
        json={
            "email": "duplicate@example.com",
            "password": "SecurePassword123!",
            "name": "Duplicate User"
        }
    )

    # Try to register another user with the same email
    response = client.post(
        "/auth/register",
        json={
            "email": "duplicate@example.com",
            "password": "AnotherPassword456!",
            "name": "Another User"
        }
    )

    assert response.status_code == 409  # Conflict
    data = response.json()
    assert "User already exists" in data["detail"]