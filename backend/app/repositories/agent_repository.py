from beanie import PydanticObjectId
from app.models.agent import Agent
from app.models.user import User


class AgentRepository:
    async def get_by_id(self, agent_id: str) -> Agent | None:
        return await Agent.get(agent_id)

    async def list_by_owner(self, owner: User, skip: int = 0, limit: int = 20) -> list[Agent]:
        return await Agent.find(Agent.owner.id == PydanticObjectId(str(owner.id))).skip(skip).limit(limit).to_list()

    async def create(self, owner: User, **kwargs) -> Agent:
        agent = Agent(owner=owner, **kwargs)
        await agent.insert()
        return agent

    async def update(self, agent: Agent, **kwargs) -> Agent:
        from datetime import datetime, timezone
        kwargs["updated_at"] = datetime.now(timezone.utc)
        await agent.set(kwargs)
        return agent

    async def delete(self, agent: Agent) -> None:
        await agent.delete()


agent_repo = AgentRepository()
