from datetime import datetime
from pydantic import BaseModel, Field

PRIORITY_VALUES = {"low", "medium", "high"}
STATUS_VALUES = {"pending", "in_progress", "completed", "cancelled"}
CATEGORY_VALUES = {"Study", "Work", "Personal", "Meeting", "Project", "Other"}


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = ""
    priority: str = "medium"
    status: str = "pending"
    dueDate: datetime | None = None
    labels: list[str] = Field(default_factory=list)


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    priority: str | None = None
    status: str | None = None
    dueDate: datetime | None = None
    labels: list[str] | None = None


class TaskResponse(BaseModel):
    id: str
    userId: str
    title: str
    description: str
    priority: str
    status: str
    category: str
    estimatedTime: float
    dueDate: datetime | None
    labels: list[str]
    createdAt: datetime
    updatedAt: datetime

    model_config = {"from_attributes": True}
