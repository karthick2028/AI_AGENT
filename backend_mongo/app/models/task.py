import enum
from datetime import datetime
from typing import Optional
from beanie import Document, Link
from pydantic import Field
from pymongo import IndexModel, ASCENDING
from app.models.user import User
from app.models.agent import Agent


class TaskStatus(str, enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class TaskPriority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class Task(Document):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    status: TaskStatus = TaskStatus.PENDING
    priority: TaskPriority = TaskPriority.MEDIUM
    due_date: Optional[datetime] = None
    tags: list[str] = Field(default_factory=list)
    owner: Link[User]
    agent: Optional[Link[Agent]] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "tasks"
        indexes = [
            IndexModel([("owner.$id", ASCENDING)]),
            IndexModel([("status", ASCENDING)]),
            IndexModel([("priority", ASCENDING)]),
            IndexModel([("due_date", ASCENDING)]),
        ]
