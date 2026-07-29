from datetime import datetime, timezone
from beanie import Document, Link
from pydantic import Field
from app.models.user import User


class Agent(Document):
    name: str
    description: str = ""
    agent_type: str = "general"     # general | research | coding | writing
    config: dict = Field(default_factory=dict)
    is_active: bool = True
    owner: Link[User]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "agents"
