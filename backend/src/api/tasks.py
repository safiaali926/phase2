from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session, select
from typing import List
from ..database import get_session
from ..models.task import Task, TaskCreate, TaskUpdate, TaskPublic
from ..middleware.auth_middleware import get_current_user
from ..models.user import UserPublic, UserAuth
from ..services.task_service import create_task, get_tasks_for_user, get_task_by_id, update_task, delete_task

router = APIRouter(prefix="/tasks", tags=["tasks"])

@router.get("", response_model=List[TaskPublic])
def get_tasks(
    current_user: UserAuth = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Retrieve all tasks for authenticated user.
    """
    tasks = get_tasks_for_user(current_user.id, session)
    return tasks


@router.post("", response_model=TaskPublic)
def create_new_task(
    task_data: TaskCreate,
    current_user: UserAuth = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Create a new task for authenticated user.
    """
    # Create task data dict and ensure user_id is set correctly
    task_data_dict = task_data.model_dump()
    task_data_dict['user_id'] = current_user.id
    task_to_create = TaskCreate(**task_data_dict)

    task = create_task(task_to_create, session)
    return task


@router.get("/{task_id}", response_model=TaskPublic)
def get_single_task(
    task_id: str,
    current_user: UserAuth = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Get a specific task for authenticated user.
    """
    task = get_task_by_id(task_id, current_user.id, session)

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    return task


@router.put("/{task_id}", response_model=TaskPublic)
def update_existing_task(
    task_id: str,
    task_data: TaskUpdate,
    current_user: UserAuth = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Update a specific task for authenticated user.
    """
    task = update_task(task_id, current_user.id, task_data, session)

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    return task


@router.delete("/{task_id}")
def delete_specific_task(
    task_id: str,
    current_user: UserAuth = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Delete a specific task for authenticated user.
    """
    success = delete_task(task_id, current_user.id, session)

    if not success:
        raise HTTPException(status_code=404, detail="Task not found")

    return {"success": True, "message": "Task deleted successfully"}