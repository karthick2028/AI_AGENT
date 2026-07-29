from fastapi import APIRouter, Depends, Query, status
from app.schemas.agent import AgentCreate, AgentUpdate, AgentResponse
from app.schemas.common import ResponseModel, PaginatedResponse
from app.services.agent_service import agent_service
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.utils.serializers import agent_to_response

router = APIRouter(prefix="/agents", tags=["Agents"])


@router.get("", response_model=PaginatedResponse[AgentResponse])
async def list_agents(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
):
    agents, total = await agent_service.list(str(current_user.id), page, page_size)
    return PaginatedResponse(
        total=total,
        page=page,
        page_size=page_size,
        has_next=(page * page_size) < total,
        data=[agent_to_response(a) for a in agents],
    )


@router.post("", response_model=ResponseModel[AgentResponse], status_code=status.HTTP_201_CREATED)
async def create_agent(data: AgentCreate, current_user: User = Depends(get_current_user)):
    agent = await agent_service.create(data, current_user)
    return ResponseModel(message="Agent created", data=agent_to_response(agent))


@router.get("/{agent_id}", response_model=ResponseModel[AgentResponse])
async def get_agent(agent_id: str, current_user: User = Depends(get_current_user)):
    agent = await agent_service.get(agent_id, str(current_user.id))
    return ResponseModel(data=agent_to_response(agent))


@router.patch("/{agent_id}", response_model=ResponseModel[AgentResponse])
async def update_agent(
    agent_id: str,
    data: AgentUpdate,
    current_user: User = Depends(get_current_user),
):
    agent = await agent_service.update(agent_id, data, str(current_user.id))
    return ResponseModel(message="Agent updated", data=agent_to_response(agent))


@router.delete("/{agent_id}", response_model=ResponseModel)
async def delete_agent(agent_id: str, current_user: User = Depends(get_current_user)):
    await agent_service.delete(agent_id, str(current_user.id))
    return ResponseModel(message="Agent deleted")
