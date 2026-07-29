from datetime import datetime
from beanie import PydanticObjectId
from app.models.task import Task
from app.models.user import User
from app.schemas.task import TaskCreate, TaskUpdate
from app.repositories import task_repo, agent_repo
from app.core.exceptions import NotFoundError, ForbiddenError


class TaskService:

    async def _get_owned(self, task_id: str, owner_id: str) -> Task:
        task = await task_repo.get_by_id(task_id)
        if not task:
            raise NotFoundError("Task")
        if str(task.owner.id) != owner_id:
            raise ForbiddenError()
        return task

    async def create(self, data: TaskCreate, owner: User) -> Task:
        agent = None
        if data.agent_id:
            agent = await agent_repo.get_by_id(data.agent_id)
            if not agent:
                raise NotFoundError("Agent")

        task = Task(
            title=data.title,
            description=data.description,
            priority=data.priority,
            due_date=data.due_date,
            tags=data.tags,
            owner=owner,
            agent=agent,
        )
        return await task_repo.create(task)

    async def list(self, owner_id: str, page: int, page_size: int) -> tuple[list[Task], int]:
        skip = (page - 1) * page_size
        tasks = await task_repo.list_by_owner(owner_id, skip=skip, limit=page_size)
        total = await task_repo.count_by_owner(owner_id)
        return tasks, total

    async def get(self, task_id: str, owner_id: str) -> Task:
        return await self._get_owned(task_id, owner_id)

    async def update(self, task_id: str, data: TaskUpdate, owner_id: str) -> Task:
        task = await self._get_owned(task_id, owner_id)
        updates = data.model_dump(exclude_unset=True)

        if "agent_id" in updates:
            if updates["agent_id"]:
                agent = await agent_repo.get_by_id(updates.pop("agent_id"))
                if not agent:
                    raise NotFoundError("Agent")
                task.agent = agent
            else:
                task.agent = None
                updates.pop("agent_id")

        for field, value in updates.items():
            setattr(task, field, value)
        task.updated_at = datetime.utcnow()
        return await task_repo.save(task)

    async def delete(self, task_id: str, owner_id: str) -> None:
        task = await self._get_owned(task_id, owner_id)
        await task_repo.delete(task)


task_service = TaskService()
