from fastapi import APIRouter, Depends, Query, status
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse
from app.schemas.common import ResponseModel, PaginatedResponse
from app.services.task_service import task_service
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.utils.serializers import task_to_response

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.get("", response_model=PaginatedResponse[TaskResponse])
async def list_tasks(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
):
    tasks, total = await task_service.list(str(current_user.id), page, page_size)
    return PaginatedResponse(
        total=total,
        page=page,
        page_size=page_size,
        has_next=(page * page_size) < total,
        data=[task_to_response(t) for t in tasks],
    )


@router.post("", response_model=ResponseModel[TaskResponse], status_code=status.HTTP_201_CREATED)
async def create_task(data: TaskCreate, current_user: User = Depends(get_current_user)):
    task = await task_service.create(data, current_user)
    return ResponseModel(message="Task created", data=task_to_response(task))


@router.get("/{task_id}", response_model=ResponseModel[TaskResponse])
async def get_task(task_id: str, current_user: User = Depends(get_current_user)):
    task = await task_service.get(task_id, str(current_user.id))
    return ResponseModel(data=task_to_response(task))


@router.patch("/{task_id}", response_model=ResponseModel[TaskResponse])
async def update_task(
    task_id: str,
    data: TaskUpdate,
    current_user: User = Depends(get_current_user),
):
    task = await task_service.update(task_id, data, str(current_user.id))
    return ResponseModel(message="Task updated", data=task_to_response(task))


@router.delete("/{task_id}", response_model=ResponseModel)
async def delete_task(task_id: str, current_user: User = Depends(get_current_user)):
    await task_service.delete(task_id, str(current_user.id))
    return ResponseModel(message="Task deleted")
