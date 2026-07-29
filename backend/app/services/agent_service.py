from app.repositories.agent_repository import agent_repo
from app.schemas.agent import AgentCreate, AgentUpdate, AgentOut
from app.models.user import User
from app.core.exceptions import NotFoundException, ForbiddenException


def _to_out(agent) -> AgentOut:
    return AgentOut(
        id=str(agent.id),
        name=agent.name,
        description=agent.description,
        agent_type=agent.agent_type,
        config=agent.config,
        is_active=agent.is_active,
        owner_id=str(agent.owner.ref.id) if hasattr(agent.owner, "ref") else str(agent.owner.id),
        created_at=agent.created_at,
        updated_at=agent.updated_at,
    )


class AgentService:
    async def create(self, data: AgentCreate, user: User) -> AgentOut:
        agent = await agent_repo.create(owner=user, **data.model_dump())
        return _to_out(agent)

    async def list_agents(self, user: User, skip: int, limit: int) -> list[AgentOut]:
        agents = await agent_repo.list_by_owner(user, skip, limit)
        return [_to_out(a) for a in agents]

    async def get(self, agent_id: str, user: User) -> AgentOut:
        agent = await agent_repo.get_by_id(agent_id)
        if not agent:
            raise NotFoundException("Agent")
        owner_id = str(agent.owner.ref.id) if hasattr(agent.owner, "ref") else str(agent.owner.id)
        if owner_id != str(user.id) and user.role != "admin":
            raise ForbiddenException()
        return _to_out(agent)

    async def update(self, agent_id: str, data: AgentUpdate, user: User) -> AgentOut:
        agent = await agent_repo.get_by_id(agent_id)
        if not agent:
            raise NotFoundException("Agent")
        owner_id = str(agent.owner.ref.id) if hasattr(agent.owner, "ref") else str(agent.owner.id)
        if owner_id != str(user.id) and user.role != "admin":
            raise ForbiddenException()
        updated = await agent_repo.update(agent, **data.model_dump(exclude_none=True))
        return _to_out(updated)

    async def delete(self, agent_id: str, user: User) -> None:
        agent = await agent_repo.get_by_id(agent_id)
        if not agent:
            raise NotFoundException("Agent")
        owner_id = str(agent.owner.ref.id) if hasattr(agent.owner, "ref") else str(agent.owner.id)
        if owner_id != str(user.id) and user.role != "admin":
            raise ForbiddenException()
        await agent_repo.delete(agent)


agent_service = AgentService()
