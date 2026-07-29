from datetime import datetime
from app.repositories import task_repository as repo
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse, PRIORITY_VALUES, STATUS_VALUES
from app.core.exceptions import NotFoundException, ForbiddenException, BadRequestException
from app.models.task import Task
from app.agents.task_agent import analyze_task


def _to_response(task: Task) -> TaskResponse:
    return TaskResponse(
        id=str(task.id),
        userId=str(task.userId),
        title=task.title,
        description=task.description,
        priority=task.priority,
        status=task.status,
        category=task.category,
        estimatedTime=task.estimatedTime,
        dueDate=task.dueDate,
        labels=task.labels,
        createdAt=task.createdAt,
        updatedAt=task.updatedAt,
    )


async def create_task(userId: str, data: TaskCreate) -> TaskResponse:
    if data.status not in STATUS_VALUES:
        raise BadRequestException(f"Invalid status. Allowed: {STATUS_VALUES}")

    analysis = await analyze_task(data.title, data.description)
    priority      = analysis["priority"].lower()      # agent returns High/Medium/Low → normalise
    category      = analysis["category"]
    estimated_time = analysis["estimated_hours"]

    task = await repo.create_task(
        userId,
        **data.model_dump(),
        priority=priority,
        category=category,
        estimatedTime=estimated_time,
    )
    return _to_response(task)


async def get_task(task_id: str, userId: str) -> TaskResponse:
    task = await repo.find_task_by_id(task_id)
    if not task:
        raise NotFoundException("Task")
    if str(task.userId) != userId:
        raise ForbiddenException()
    return _to_response(task)


async def list_tasks(userId: str, skip: int = 0, limit: int = 20) -> list[TaskResponse]:
    tasks = await repo.find_tasks_by_user(userId, skip, limit)
    return [_to_response(t) for t in tasks]


async def update_task(task_id: str, userId: str, data: TaskUpdate) -> TaskResponse:
    fields = data.model_dump(exclude_none=True)
    if not fields:
        raise BadRequestException("No fields provided for update")
    if "priority" in fields and fields["priority"] not in PRIORITY_VALUES:
        raise BadRequestException(f"Invalid priority. Allowed: {PRIORITY_VALUES}")
    if "status" in fields and fields["status"] not in STATUS_VALUES:
        raise BadRequestException(f"Invalid status. Allowed: {STATUS_VALUES}")

    task = await repo.find_task_by_id(task_id)
    if not task:
        raise NotFoundException("Task")
    if str(task.userId) != userId:
        raise ForbiddenException()

    updated = await repo.update_task(task_id, **fields)
    return _to_response(updated)


async def search_tasks(userId: str, query: str, skip: int = 0, limit: int = 20) -> list[TaskResponse]:
    if not query.strip():
        raise BadRequestException("Search query cannot be empty")
    tasks = await repo.search_tasks(userId, query, skip, limit)
    return [_to_response(t) for t in tasks]


async def filter_tasks(
    userId: str,
    priority: str | None = None,
    status: str | None = None,
    due_before: datetime | None = None,
    due_after: datetime | None = None,
    labels: list[str] | None = None,
    skip: int = 0,
    limit: int = 20,
) -> list[TaskResponse]:
    if priority and priority not in PRIORITY_VALUES:
        raise BadRequestException(f"Invalid priority. Allowed: {PRIORITY_VALUES}")
    if status and status not in STATUS_VALUES:
        raise BadRequestException(f"Invalid status. Allowed: {STATUS_VALUES}")
    tasks = await repo.find_tasks_by_filters(
        userId=userId,
        priority=priority,
        status=status,
        due_before=due_before,
        due_after=due_after,
        labels=labels,
        skip=skip,
        limit=limit,
    )
    return [_to_response(t) for t in tasks]


async def delete_task(task_id: str, userId: str) -> None:
    task = await repo.find_task_by_id(task_id)
    if not task:
        raise NotFoundException("Task")
    if str(task.userId) != userId:
        raise ForbiddenException()
    await repo.delete_task(task_id)
