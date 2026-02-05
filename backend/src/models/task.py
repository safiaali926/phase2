from sqlmodel import SQLModel, Field, Relationship
from datetime import datetime
from typing import Optional
import uuid

class TaskBase(SQLModel):
    title: str = Field(min_length=1)
    description: Optional[str] = Field(default=None)
    status: str = Field(default="pending")  # 'pending', 'in-progress', 'completed'
    due_date: Optional[datetime] = Field(default=None)

class Task(TaskBase, table=True):
    """
    Represents a todo item with properties such as title, description, status (completed/incomplete),
    and timestamps; belongs to a specific user when authenticated.
    """
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    user_id: Optional[str] = Field(default=None, foreign_key="user.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationship to User
    user: Optional["User"] = Relationship(back_populates="tasks")

    # Update the updated_at field before each update
    def __setattr__(self, name, value):
        if name == 'updated_at':
            super().__setattr__('updated_at', datetime.utcnow())
        super().__setattr__(name, value)

class TaskCreate(TaskBase):
    user_id: Optional[str] = None  # This will be set by the system when creating a task

class TaskUpdate(SQLModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    due_date: Optional[datetime] = None

class TaskPublic(TaskBase):
    id: str
    user_id: Optional[str]
    created_at: datetime
    updated_at: datetime