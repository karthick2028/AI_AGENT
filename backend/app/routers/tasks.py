from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse
from app.schemas.common import ResponseModel, PaginatedResponse
from app.services.task_service import get_task, list_tasks, create_task, update_task, delete_task
from app.auth.dependencies import get_current_user, get_verified_user
from app.models.user import User

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.get("", response_model=PaginatedResponse[TaskResponse])
async def read_tasks(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    skip = (page - 1) * page_size
    tasks = await list_tasks(db, current_user.id, skip, page_size)
    return PaginatedResponse(total=len(tasks), page=page, page_size=page_size, data=tasks)


@router.post("", response_model=ResponseModel[TaskResponse], status_code=201)
async def create_new_task(
    data: TaskCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = await create_task(db, data, current_user.id)
    return ResponseModel(message="Task created", data=TaskResponse.model_validate(task))


@router.get("/{task_id}", response_model=ResponseModel[TaskResponse])
async def read_task(
    task_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = await get_task(db, task_id, current_user.id)
    return ResponseModel(data=TaskResponse.model_validate(task))


@router.patch("/{task_id}", response_model=ResponseModel[TaskResponse])
async def update_existing_task(
    task_id: str,
    data: TaskUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = await update_task(db, task_id, data, current_user.id)
    return ResponseModel(message="Task updated", data=TaskResponse.model_validate(task))


@router.delete("/{task_id}", response_model=ResponseModel)
async def delete_existing_task(
    task_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await delete_task(db, task_id, current_user.id)
    return ResponseModel(message="Task deleted")
