from datetime import datetime
from fastapi import APIRouter, Depends, Query
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse
from app.services.task_service import create_task, list_tasks, update_task, delete_task, search_tasks, filter_tasks
from app.auth.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.post("/", response_model=TaskResponse, status_code=201)
async def create_task_endpoint(
    data: TaskCreate,
    current_user: User = Depends(get_current_user),
):
    return await create_task(userId=str(current_user.id), data=data)


@router.get("/", response_model=list[TaskResponse])
async def list_tasks_endpoint(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
):
    return await list_tasks(userId=str(current_user.id), skip=skip, limit=limit)


@router.get("/search", response_model=list[TaskResponse])
async def search_tasks_endpoint(
    q: str = Query(min_length=1),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
):
    return await search_tasks(userId=str(current_user.id), query=q, skip=skip, limit=limit)


@router.get("/filter", response_model=list[TaskResponse])
async def filter_tasks_endpoint(
    priority: str | None = Query(default=None),
    status: str | None = Query(default=None),
    due_before: datetime | None = Query(default=None),
    due_after: datetime | None = Query(default=None),
    labels: list[str] | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
):
    return await filter_tasks(
        userId=str(current_user.id),
        priority=priority,
        status=status,
        due_before=due_before,
        due_after=due_after,
        labels=labels,
        skip=skip,
        limit=limit,
    )


@router.put("/{task_id}", response_model=TaskResponse)
async def update_task_endpoint(
    task_id: str,
    data: TaskUpdate,
    current_user: User = Depends(get_current_user),
):
    return await update_task(task_id=task_id, userId=str(current_user.id), data=data)


@router.delete("/{task_id}", status_code=204)
async def delete_task_endpoint(
    task_id: str,
    current_user: User = Depends(get_current_user),
):
    await delete_task(task_id=task_id, userId=str(current_user.id))
