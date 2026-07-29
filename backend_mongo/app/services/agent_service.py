from datetime import datetime
from beanie import PydanticObjectId
from app.models.agent import Agent
from app.models.user import User
from app.schemas.agent import AgentCreate, AgentUpdate
from app.repositories import agent_repo
from app.core.exceptions import NotFoundError, ForbiddenError


class AgentService:

    async def _get_owned(self, agent_id: str, owner_id: str) -> Agent:
        agent = await agent_repo.get_by_id(agent_id)
        if not agent:
            raise NotFoundError("Agent")
        if str(agent.owner.id) != owner_id:
            raise ForbiddenError()
        return agent

    async def create(self, data: AgentCreate, owner: User) -> Agent:
        agent = Agent(
            name=data.name,
            description=data.description,
            agent_type=data.agent_type,
            config=data.config,
            owner=owner,
        )
        return await agent_repo.create(agent)

    async def list(self, owner_id: str, page: int, page_size: int) -> tuple[list[Agent], int]:
        skip = (page - 1) * page_size
        agents = await agent_repo.list_by_owner(owner_id, skip=skip, limit=page_size)
        total = await agent_repo.count_by_owner(owner_id)
        return agents, total

    async def get(self, agent_id: str, owner_id: str) -> Agent:
        return await self._get_owned(agent_id, owner_id)

    async def update(self, agent_id: str, data: AgentUpdate, owner_id: str) -> Agent:
        agent = await self._get_owned(agent_id, owner_id)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(agent, field, value)
        agent.updated_at = datetime.utcnow()
        return await agent_repo.save(agent)

    async def delete(self, agent_id: str, owner_id: str) -> None:
        agent = await self._get_owned(agent_id, owner_id)
        await agent_repo.delete(agent)


agent_service = AgentService()
