from datetime import datetime, timezone
from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.task import Task
from app.repositories import task_repository as repo
from app.services.productivity_service import calculate_score
from app.agents.recommendation_agent import get_recommendations
from app.schemas.recommendation import RecommendationRequest, RecommendationResponse

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])

_ACTIVE = {"pending", "in_progress"}


@router.post("", response_model=RecommendationResponse)
async def recommend_from_inputs(body: RecommendationRequest):
    """Return recommendations from caller-supplied counts (no auth required)."""
    return await get_recommendations(
        score=body.score,
        pending=body.pending,
        overdue=body.overdue,
        meetings_today=body.meetings_today,
        high_priority=body.high_priority,
    )


@router.get("", response_model=RecommendationResponse)
async def recommend_for_user(current_user: User = Depends(get_current_user)):
    """Auto-derive all inputs from the authenticated user's tasks and return recommendations."""
    now   = datetime.now(timezone.utc)
    today = now.date()

    tasks: list[Task] = await repo.find_tasks_by_user(str(current_user.id), skip=0, limit=1000)

    def _utc(dt: datetime) -> datetime:
        return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)

    completed = [t for t in tasks if t.status == "completed"]
    overdue   = [
        t for t in tasks
        if t.status in _ACTIVE and t.dueDate and _utc(t.dueDate) < now
    ]
    pending   = [
        t for t in tasks
        if t.status in _ACTIVE and (not t.dueDate or _utc(t.dueDate) >= now)
    ]
    meetings_today = [
        t for t in tasks
        if t.category == "Meeting"
        and t.status not in {"cancelled", "completed"}
        and t.dueDate and _utc(t.dueDate).date() == today
    ]
    high_priority = [
        t for t in pending if t.priority == "high"
    ]

    meetings_attended = sum(1 for t in tasks if t.category == "Meeting" and t.status == "completed")
    meetings_expected = sum(1 for t in tasks if t.category == "Meeting")

    score_data = calculate_score(
        completed=len(completed),
        pending=len(pending),
        overdue=len(overdue),
        meetings_attended=meetings_attended,
        meetings_expected=meetings_expected,
    )

    return await get_recommendations(
        score=score_data["score"],
        pending=len(pending),
        overdue=len(overdue),
        meetings_today=len(meetings_today),
        high_priority=len(high_priority),
    )
