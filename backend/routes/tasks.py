from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List
from datetime import datetime
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from db import get_session, SessionDep
from models import Task, User, TaskCreate, TaskUpdate, TaskResponse
from dependencies import get_current_user, TokenData
from utils import validate_title, validate_description

router = APIRouter()

@router.post("/{user_id}/tasks", response_model=TaskResponse)
def create_task(
    user_id: int,
    task: TaskCreate,
    current_user: TokenData = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Create a new task for the specified user.
    """
    logger.info(f"Creating task for user_id={user_id}, authenticated_user_id={current_user.user_id}")

    # Verify that the user_id in the URL matches the authenticated user
    if current_user.user_id != user_id:
        logger.warning(f"Unauthorized task creation attempt: user_id={user_id}, authenticated_user_id={current_user.user_id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to create tasks for this user"
        )

    # Validate title
    if not validate_title(task.title):
        logger.warning(f"Invalid title provided for user_id={user_id}: '{task.title}'")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Task title is required and must be 1-255 characters"
        )

    # Validate description length if provided
    if task.description and not validate_description(task.description):
        logger.warning(f"Invalid description length for user_id={user_id}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Task description must be less than 1000 characters"
        )

    db_task = Task(
        title=task.title,
        description=task.description,
        completed=task.completed,
        owner_id=current_user.user_id
    )

    try:
        session.add(db_task)
        session.commit()
        session.refresh(db_task)
        logger.info(f"Task created successfully with id={db_task.id} for user_id={current_user.user_id}")
    except Exception as e:
        logger.error(f"Error creating task for user_id={current_user.user_id}: {str(e)}")
        session.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create task"
        )

    # Convert SQLModel object to Pydantic response model
    return TaskResponse(
        id=db_task.id,
        title=db_task.title,
        description=db_task.description,
        completed=db_task.completed,
        owner_id=db_task.owner_id,
        created_at=db_task.created_at,
        updated_at=db_task.updated_at
    )


@router.get("/{user_id}/tasks/{task_id}", response_model=TaskResponse)
def get_specific_task(
    user_id: int,
    task_id: int,
    current_user: TokenData = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Get a specific task for the specified user.
    """
    # Verify that the user_id in the URL matches the authenticated user
    if current_user.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access tasks for this user"
        )

    statement = select(Task).where(
        Task.id == task_id,
        Task.owner_id == current_user.user_id
    )
    db_task = session.exec(statement).first()

    if not db_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found or does not belong to the authenticated user"
        )

    return TaskResponse(
        id=db_task.id,
        title=db_task.title,
        description=db_task.description,
        completed=db_task.completed,
        owner_id=db_task.owner_id,
        created_at=db_task.created_at,
        updated_at=db_task.updated_at
    )


@router.get("/tasks", response_model=List[TaskResponse])
def list_tasks(
    current_user: TokenData = Depends(get_current_user),
    session: Session = Depends(get_session),
    offset: int = 0,
    limit: int = 100
):
    """
    List all tasks for the authenticated user with pagination support.

    Args:
        current_user: The authenticated user making the request
        session: Database session for querying
        offset: Number of records to skip (for pagination)
        limit: Maximum number of records to return (for pagination)

    Returns:
        List[TaskResponse]: List of tasks for the authenticated user
    """
    logger.info(f"Listing tasks for user_id={current_user.user_id}, offset={offset}, limit={limit}")

    statement = select(Task).where(Task.owner_id == current_user.user_id)
    statement = statement.offset(offset).limit(limit)
    tasks = session.exec(statement).all()

    result = [
        TaskResponse(
            id=task.id,
            title=task.title,
            description=task.description,
            completed=task.completed,
            owner_id=task.owner_id,
            created_at=task.created_at,
            updated_at=task.updated_at
        )
        for task in tasks
    ]

    logger.info(f"Returned {len(result)} tasks for user_id={current_user.user_id}")
    return result


@router.get("/tasks/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    current_user: TokenData = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Get a specific task by ID for the authenticated user.
    """
    statement = select(Task).where(
        Task.id == task_id,
        Task.owner_id == current_user.user_id
    )
    db_task = session.exec(statement).first()

    if not db_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found or does not belong to the authenticated user"
        )

    return TaskResponse(
        id=db_task.id,
        title=db_task.title,
        description=db_task.description,
        completed=db_task.completed,
        owner_id=db_task.owner_id,
        created_at=db_task.created_at,
        updated_at=db_task.updated_at
    )


@router.patch("/tasks/{task_id}/complete", response_model=TaskResponse)
def toggle_task_completion(
    task_id: int,
    current_user: TokenData = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Toggle the completion status of a specific task for the authenticated user.
    """
    # Find the task owned by the current user
    statement = select(Task).where(
        Task.id == task_id,
        Task.owner_id == current_user.user_id
    )
    db_task = session.exec(statement).first()

    if not db_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found or does not belong to the authenticated user"
        )

    # Toggle the completion status
    db_task.completed = not db_task.completed
    db_task.updated_at = datetime.utcnow()
    session.add(db_task)
    session.commit()
    session.refresh(db_task)

    return TaskResponse(
        id=db_task.id,
        title=db_task.title,
        description=db_task.description,
        completed=db_task.completed,
        owner_id=db_task.owner_id,
        created_at=db_task.created_at,
        updated_at=db_task.updated_at
    )


@router.put("/tasks/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    task_update: TaskUpdate,
    current_user: TokenData = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Update a specific task for the authenticated user.
    """
    logger.info(f"Updating task id={task_id} for user_id={current_user.user_id}")

    # Find the task owned by the current user
    statement = select(Task).where(
        Task.id == task_id,
        Task.owner_id == current_user.user_id
    )
    db_task = session.exec(statement).first()

    if not db_task:
        logger.warning(f"Attempt to update non-existent task id={task_id} by user_id={current_user.user_id}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found or does not belong to the authenticated user"
        )

    # Validate title if provided
    if task_update.title is not None and not validate_title(task_update.title):
        logger.warning(f"Invalid title provided for task update by user_id={current_user.user_id}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Task title must be 1-255 characters"
        )

    # Validate description length if provided
    if task_update.description is not None and not validate_description(task_update.description):
        logger.warning(f"Invalid description provided for task update by user_id={current_user.user_id}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Task description must be less than 1000 characters"
        )

    try:
        # Update the task with provided fields
        update_data = task_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_task, field, value)

        db_task.updated_at = datetime.utcnow()
        session.add(db_task)
        session.commit()
        session.refresh(db_task)
        logger.info(f"Task id={task_id} updated successfully for user_id={current_user.user_id}")
    except Exception as e:
        logger.error(f"Error updating task id={task_id} for user_id={current_user.user_id}: {str(e)}")
        session.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update task"
        )

    # Convert SQLModel object to Pydantic response model
    return TaskResponse(
        id=db_task.id,
        title=db_task.title,
        description=db_task.description,
        completed=db_task.completed,
        owner_id=db_task.owner_id,
        created_at=db_task.created_at,
        updated_at=db_task.updated_at
    )


@router.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    current_user: TokenData = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Delete a specific task for the authenticated user.
    """
    logger.info(f"Deleting task id={task_id} for user_id={current_user.user_id}")

    # Find the task owned by the current user
    statement = select(Task).where(
        Task.id == task_id,
        Task.owner_id == current_user.user_id
    )
    db_task = session.exec(statement).first()

    if not db_task:
        logger.warning(f"Attempt to delete non-existent task id={task_id} by user_id={current_user.user_id}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found or does not belong to the authenticated user"
        )

    try:
        session.delete(db_task)
        session.commit()
        logger.info(f"Task id={task_id} deleted successfully for user_id={current_user.user_id}")
    except Exception as e:
        logger.error(f"Error deleting task id={task_id} for user_id={current_user.user_id}: {str(e)}")
        session.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete task"
        )

    return {"message": "Task deleted successfully"}


@router.patch("/tasks/{task_id}", response_model=TaskResponse)
def patch_task(
    task_id: int,
    task_update: TaskUpdate,
    current_user: TokenData = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Partially update a specific task for the authenticated user (e.g., toggle completion).
    """
    # Find the task owned by the current user
    statement = select(Task).where(
        Task.id == task_id,
        Task.owner_id == current_user.user_id
    )
    db_task = session.exec(statement).first()

    if not db_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found or does not belong to the authenticated user"
        )

    # Validate title if provided
    if task_update.title is not None and not validate_title(task_update.title):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Task title must be 1-255 characters"
        )

    # Validate description length if provided
    if task_update.description is not None and not validate_description(task_update.description):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Task description must be less than 1000 characters"
        )

    # Update the task with provided fields
    update_data = task_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_task, field, value)

    db_task.updated_at = datetime.utcnow()
    session.add(db_task)
    session.commit()
    session.refresh(db_task)

    # Convert SQLModel object to Pydantic response model
    return TaskResponse(
        id=db_task.id,
        title=db_task.title,
        description=db_task.description,
        completed=db_task.completed,
        owner_id=db_task.owner_id,
        created_at=db_task.created_at,
        updated_at=db_task.updated_at
    )