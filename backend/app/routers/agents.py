from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.agent import AgentCreate, AgentUpdate, AgentResponse
from app.schemas.common import ResponseModel, PaginatedResponse
from app.services.agent_service import get_agent, list_agents, create_agent, update_agent, delete_agent
from app.auth.dependencies import get_current_user, get_verified_user
from app.models.user import User

router = APIRouter(prefix="/agents", tags=["Agents"])


@router.get("", response_model=PaginatedResponse[AgentResponse])
async def read_agents(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    skip = (page - 1) * page_size
    agents = await list_agents(db, current_user.id, skip, page_size)
    return PaginatedResponse(total=len(agents), page=page, page_size=page_size, data=agents)


@router.post("", response_model=ResponseModel[AgentResponse], status_code=201)
async def create_new_agent(
    data: AgentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    agent = await create_agent(db, data, current_user.id)
    return ResponseModel(message="Agent created", data=AgentResponse.model_validate(agent))


@router.get("/{agent_id}", response_model=ResponseModel[AgentResponse])
async def read_agent(
    agent_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    agent = await get_agent(db, agent_id, current_user.id)
    return ResponseModel(data=AgentResponse.model_validate(agent))


@router.patch("/{agent_id}", response_model=ResponseModel[AgentResponse])
async def update_existing_agent(
    agent_id: str,
    data: AgentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    agent = await update_agent(db, agent_id, data, current_user.id)
    return ResponseModel(message="Agent updated", data=AgentResponse.model_validate(agent))


@router.delete("/{agent_id}", response_model=ResponseModel)
async def delete_existing_agent(
    agent_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await delete_agent(db, agent_id, current_user.id)
    return ResponseModel(message="Agent deleted")
