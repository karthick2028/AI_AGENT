from pydantic import BaseModel, Field
from datetime import datetime


class AgentCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    description: str = ""
    agent_type: str = "general"
    config: dict = Field(default_factory=dict)


class AgentUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = None
    agent_type: str | None = None
    config: dict | None = None
    is_active: bool | None = None


class AgentOut(BaseModel):
    id: str
    name: str
    description: str
    agent_type: str
    config: dict
    is_active: bool
    owner_id: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
