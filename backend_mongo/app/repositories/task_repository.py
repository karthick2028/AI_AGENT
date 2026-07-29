from typing import Optional
from beanie import PydanticObjectId
from app.models.task import Task


class TaskRepository:

    @staticmethod
    async def get_by_id(task_id: str) -> Optional[Task]:
        try:
            return await Task.get(PydanticObjectId(task_id), fetch_links=True)
        except Exception:
            return None

    @staticmethod
    async def list_by_owner(owner_id: str, skip: int = 0, limit: int = 20) -> list[Task]:
        return (
            await Task.find(Task.owner.id == PydanticObjectId(owner_id), fetch_links=True)
            .skip(skip)
            .limit(limit)
            .to_list()
        )

    @staticmethod
    async def count_by_owner(owner_id: str) -> int:
        return await Task.find(Task.owner.id == PydanticObjectId(owner_id)).count()

    @staticmethod
    async def create(task: Task) -> Task:
        await task.insert()
        return task

    @staticmethod
    async def save(task: Task) -> Task:
        await task.save()
        return task

    @staticmethod
    async def delete(task: Task) -> None:
        await task.delete()


task_repo = TaskRepository()
