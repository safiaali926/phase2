"""
SQLModel database models and Pydantic request/response models for the Task Management API

This module defines the User and Task database models, as well as the request and
response models used by the API endpoints.
"""

from sqlmodel import SQLModel, Field, Relationship
from typing import Optional
from datetime import datetime
from pydantic import BaseModel


class User(SQLModel, table=True):
    """
    User model representing an authenticated user in the system.

    Attributes:
        id: Primary key identifier for the user
        email: Unique email address for the user (indexed)
        username: Unique username for the user (indexed)
        password_hash: BCrypt hash of the user's password
        created_at: Timestamp when the user was created
        updated_at: Timestamp when the user was last updated
        tasks: List of tasks associated with this user
    """
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    username: str = Field(unique=True, index=True)
    password_hash: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationship to tasks
    tasks: list["Task"] = Relationship(back_populates="owner")


class TaskBase(SQLModel):
    """
    Base model containing common fields for Task model.

    Attributes:
        title: Required title of the task (1-255 characters)
        description: Optional description of the task (up to 1000 characters)
        completed: Boolean indicating if the task is completed (default False)
    """
    title: str = Field(min_length=1, max_length=255)  # Required, indexed
    description: Optional[str] = Field(default=None, max_length=1000)  # Optional
    completed: bool = Field(default=False)  # Default to False


class Task(TaskBase, table=True):
    """
    Task model representing a task in the system.

    Attributes:
        id: Primary key identifier for the task
        owner_id: Foreign key linking to the User who owns this task
        title: Required title of the task (1-255 characters)
        description: Optional description of the task (up to 1000 characters)
        completed: Boolean indicating if the task is completed (default False)
        created_at: Timestamp when the task was created
        updated_at: Timestamp when the task was last updated
        owner: Reference to the User who owns this task
    """
    id: Optional[int] = Field(default=None, primary_key=True)
    owner_id: int = Field(foreign_key="user.id")  # Links to User
    created_at: datetime = Field(default_factory=datetime.utcnow)  # Auto-generated
    updated_at: datetime = Field(default_factory=datetime.utcnow)  # Auto-updated

    # Relationship to owner
    owner: User = Relationship(back_populates="tasks")


class TaskCreate(BaseModel):
    """
    Request model for creating a new task.

    Attributes:
        title: Required title of the task
        description: Optional description of the task
        completed: Optional initial completion status (defaults to False)
    """
    title: str
    description: Optional[str] = None
    completed: bool = False


class TaskUpdate(BaseModel):
    """
    Request model for updating an existing task.

    Attributes:
        title: Optional new title for the task
        description: Optional new description for the task
        completed: Optional new completion status
    """
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None


class TaskResponse(BaseModel):
    """
    Response model for returning task data.

    Attributes:
        id: Unique identifier for the task
        title: Title of the task
        description: Description of the task
        completed: Completion status of the task
        owner_id: ID of the user who owns this task
        created_at: Timestamp when the task was created
        updated_at: Timestamp when the task was last updated
    """
    id: int
    title: str
    description: Optional[str]
    completed: bool
    owner_id: int
    created_at: datetime
    updated_at: datetime