from fastapi import APIRouter, Depends
from app.auth.dependencies import get_current_user
from app.schemas.agent import AgentCreate, AgentUpdate, AgentOut
from app.services.agent_service import agent_service
from app.models.user import User
from app.core.responses import ok

router = APIRouter(prefix="/agents", tags=["Agents"])


@router.post("/", status_code=201)
async def create_agent(data: AgentCreate, user: User = Depends(get_current_user)):
    agent = await agent_service.create(data, user)
    return ok(agent, "Agent created")


@router.get("/")
async def list_agents(skip: int = 0, limit: int = 20, user: User = Depends(get_current_user)):
    agents = await agent_service.list_agents(user, skip, limit)
    return ok(agents)


@router.get("/{agent_id}")
async def get_agent(agent_id: str, user: User = Depends(get_current_user)):
    return ok(await agent_service.get(agent_id, user))


@router.patch("/{agent_id}")
async def update_agent(agent_id: str, data: AgentUpdate, user: User = Depends(get_current_user)):
    return ok(await agent_service.update(agent_id, data, user))


@router.delete("/{agent_id}", status_code=204)
async def delete_agent(agent_id: str, user: User = Depends(get_current_user)):
    await agent_service.delete(agent_id, user)
