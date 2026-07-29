from datetime import datetime, timezone
from beanie import Document, Indexed
from pydantic import Field
from beanie import PydanticObjectId


class Task(Document):
    userId: Indexed(PydanticObjectId)
    title: str
    description: str = ""
    priority: str = "medium"        # low | medium | high
    status: str = "pending"         # pending | in_progress | completed | cancelled
    category: str = "Other"         # Study | Work | Personal | Meeting | Project | Other
    estimatedTime: float = 0.0      # hours estimated by the task agent
    dueDate: datetime | None = None
    labels: list[str] = Field(default_factory=list)
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updatedAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "tasks"
