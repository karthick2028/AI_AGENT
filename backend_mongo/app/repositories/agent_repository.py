from typing import Optional
from beanie import PydanticObjectId
from app.models.agent import Agent


class AgentRepository:

    @staticmethod
    async def get_by_id(agent_id: str) -> Optional[Agent]:
        try:
            return await Agent.get(PydanticObjectId(agent_id), fetch_links=True)
        except Exception:
            return None

    @staticmethod
    async def list_by_owner(owner_id: str, skip: int = 0, limit: int = 20) -> list[Agent]:
        return (
            await Agent.find(Agent.owner.id == PydanticObjectId(owner_id), fetch_links=True)
            .skip(skip)
            .limit(limit)
            .to_list()
        )

    @staticmethod
    async def count_by_owner(owner_id: str) -> int:
        return await Agent.find(Agent.owner.id == PydanticObjectId(owner_id)).count()

    @staticmethod
    async def create(agent: Agent) -> Agent:
        await agent.insert()
        return agent

    @staticmethod
    async def save(agent: Agent) -> Agent:
        await agent.save()
        return agent

    @staticmethod
    async def delete(agent: Agent) -> None:
        await agent.delete()


agent_repo = AgentRepository()
