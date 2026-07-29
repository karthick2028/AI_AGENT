import enum
from datetime import datetime
from typing import Optional
from beanie import Document, Link
from pydantic import Field
from pymongo import IndexModel, ASCENDING
from app.models.user import User


class AgentStatus(str, enum.Enum):
    IDLE = "idle"
    RUNNING = "running"
    PAUSED = "paused"
    COMPLETED = "completed"
    FAILED = "failed"


class AgentType(str, enum.Enum):
    PRODUCTIVITY = "productivity"
    RESEARCH = "research"
    CODING = "coding"
    COMMUNICATION = "communication"
    CUSTOM = "custom"


class Agent(Document):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    agent_type: AgentType = AgentType.CUSTOM
    status: AgentStatus = AgentStatus.IDLE
    is_active: bool = True
    config: dict = Field(default_factory=dict)
    owner: Link[User]
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "agents"
        indexes = [
            IndexModel([("owner.$id", ASCENDING)]),
            IndexModel([("status", ASCENDING)]),
            IndexModel([("agent_type", ASCENDING)]),
        ]
