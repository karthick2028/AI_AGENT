from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from app.models.agent import AgentStatus, AgentType


class AgentCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    agent_type: AgentType = AgentType.CUSTOM
    config: dict = Field(default_factory=dict)


class AgentUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    status: Optional[AgentStatus] = None
    is_active: Optional[bool] = None
    config: Optional[dict] = None


class AgentResponse(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    agent_type: AgentType
    status: AgentStatus
    is_active: bool
    config: dict
    owner_id: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
