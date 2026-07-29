from app.models.user import User
from app.models.agent import Agent
from app.models.task import Task
from app.schemas.user import UserResponse
from app.schemas.agent import AgentResponse
from app.schemas.task import TaskResponse


def user_to_response(user: User) -> UserResponse:
    return UserResponse(
        id=str(user.id),
        email=user.email,
        username=user.username,
        full_name=user.full_name,
        role=user.role,
        is_active=user.is_active,
        is_verified=user.is_verified,
        is_superuser=user.is_superuser,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


def agent_to_response(agent: Agent) -> AgentResponse:
    return AgentResponse(
        id=str(agent.id),
        name=agent.name,
        description=agent.description,
        agent_type=agent.agent_type,
        status=agent.status,
        is_active=agent.is_active,
        config=agent.config,
        owner_id=str(agent.owner.id),
        created_at=agent.created_at,
        updated_at=agent.updated_at,
    )


def task_to_response(task: Task) -> TaskResponse:
    return TaskResponse(
        id=str(task.id),
        title=task.title,
        description=task.description,
        status=task.status,
        priority=task.priority,
        due_date=task.due_date,
        tags=task.tags,
        owner_id=str(task.owner.id),
        agent_id=str(task.agent.id) if task.agent else None,
        created_at=task.created_at,
        updated_at=task.updated_at,
    )
