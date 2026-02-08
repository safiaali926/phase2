from sqlmodel import Session, select
from typing import List, Optional
from ..models.task import Task, TaskCreate, TaskUpdate, TaskPublic
from datetime import datetime

def create_task(task_create: TaskCreate, session: Session) -> Task:
    """
    Create a new task.

    Args:
        task_create: Task creation data
        session: Database session

    Returns:
        The created Task object
    """
    # Create the task object from the input data
    db_task = Task(
        title=task_create.title,
        description=task_create.description,
        status=task_create.status,
        due_date=task_create.due_date,
        user_id=task_create.user_id
    )

    session.add(db_task)
    session.commit()
    session.refresh(db_task)

    return db_task

def get_tasks_for_user(user_id: str, session: Session) -> List[Task]:
    """
    Get all tasks for a specific user.

    Args:
        user_id: The ID of the user
        session: Database session

    Returns:
        List of tasks belonging to the user
    """
    statement = select(Task).where(Task.user_id == user_id)
    tasks = session.exec(statement).all()
    return tasks

def get_task_by_id(task_id: str, user_id: str, session: Session) -> Optional[Task]:
    """
    Get a specific task by ID for a specific user.

    Args:
        task_id: The ID of the task
        user_id: The ID of the user (for authorization check)
        session: Database session

    Returns:
        The task if found and belongs to the user, None otherwise
    """
    statement = select(Task).where(Task.id == task_id, Task.user_id == user_id)
    task = session.exec(statement).first()
    return task

def update_task(task_id: str, user_id: str, task_update: TaskUpdate, session: Session) -> Optional[Task]:
    """
    Update a specific task for a specific user.

    Args:
        task_id: The ID of the task to update
        user_id: The ID of the user (for authorization check)
        task_update: Task update data
        session: Database session

    Returns:
        The updated task if found and belongs to the user, None otherwise
    """
    # First, get the task to update
    task = get_task_by_id(task_id, user_id, session)

    if not task:
        return None

    # Update the task with the provided data
    update_data = task_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(task, field, value)

    # Update the updated_at timestamp
    task.updated_at = datetime.utcnow()

    session.add(task)
    session.commit()
    session.refresh(task)

    return task

def delete_task(task_id: str, user_id: str, session: Session) -> bool:
    """
    Delete a specific task for a specific user.

    Args:
        task_id: The ID of the task to delete
        user_id: The ID of the user (for authorization check)
        session: Database session

    Returns:
        True if the task was deleted, False if not found
    """
    task = get_task_by_id(task_id, user_id, session)

    if not task:
        return False

    session.delete(task)
    session.commit()

    return True