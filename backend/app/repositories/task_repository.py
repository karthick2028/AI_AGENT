from datetime import datetime, timezone
from beanie import PydanticObjectId
from app.models.task import Task


async def create_task(userId: str, **fields) -> Task:
    task = Task(userId=PydanticObjectId(userId), **fields)
    await task.insert()
    return task


async def find_task_by_id(task_id: str) -> Task | None:
    return await Task.get(PydanticObjectId(task_id))


async def find_tasks_by_user(userId: str, skip: int = 0, limit: int = 20) -> list[Task]:
    return (
        await Task.find(Task.userId == PydanticObjectId(userId))
        .skip(skip)
        .limit(limit)
        .to_list()
    )


async def update_task(task_id: str, **fields) -> Task | None:
    task = await find_task_by_id(task_id)
    if not task:
        return None
    fields["updatedAt"] = datetime.now(timezone.utc)
    await task.set(fields)
    return task


async def find_tasks_by_filters(
    userId: str,
    priority: str | None = None,
    status: str | None = None,
    due_before: datetime | None = None,
    due_after: datetime | None = None,
    labels: list[str] | None = None,
    skip: int = 0,
    limit: int = 20,
) -> list[Task]:
    query: dict = {"userId": PydanticObjectId(userId)}
    if priority:
        query["priority"] = priority
    if status:
        query["status"] = status
    if due_before or due_after:
        query["dueDate"] = {}
        if due_after:
            query["dueDate"]["$gte"] = due_after
        if due_before:
            query["dueDate"]["$lte"] = due_before
    if labels:
        query["labels"] = {"$all": labels}
    return await Task.find(query).skip(skip).limit(limit).to_list()


async def search_tasks(
    userId: str, query: str, skip: int = 0, limit: int = 20
) -> list[Task]:
    regex = {"$regex": query, "$options": "i"}
    return (
        await Task.find(
            {"userId": PydanticObjectId(userId), "$or": [{"title": regex}, {"description": regex}]}
        )
        .skip(skip)
        .limit(limit)
        .to_list()
    )


async def delete_task(task_id: str) -> bool:
    task = await find_task_by_id(task_id)
    if not task:
        return False
    await task.delete()
    return True
