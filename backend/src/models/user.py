from sqlmodel import SQLModel, Field, Relationship
from typing import TYPE_CHECKING, List

if TYPE_CHECKING:
    from .task import Task
from datetime import datetime
from typing import Optional
import uuid

class UserBase(SQLModel):
    email: str = Field(unique=True, nullable=False)
    name: Optional[str] = Field(default=None)

class User(UserBase, table=True):
    """
    Represents a user in the system, identified by user_id and email when authenticated;
    may be anonymous when unauthenticated.
    """
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    hashed_password: str = Field(nullable=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_verified: bool = Field(default=False)

    # Relationship to tasks
    tasks: List["Task"] = Relationship(back_populates="user")

    # Update the updated_at field before each update
    def __setattr__(self, name, value):
        if name == 'updated_at':
            super().__setattr__('updated_at', datetime.utcnow())
        super().__setattr__(name, value)

class UserCreate(UserBase):
    password: str

class UserPublic(UserBase):
    id: str
    created_at: datetime
    updated_at: datetime
    is_verified: bool

class UserAuth(UserBase):
    """Simplified user model for authentication purposes"""
    id: str
    is_verified: bool

class UserLogin(SQLModel):
    email: str
    password: str