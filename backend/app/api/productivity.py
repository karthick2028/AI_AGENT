from datetime import datetime, timezone
from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.task import Task
from app.repositories import task_repository as repo
from app.schemas.productivity import ProductivityScoreRequest, ProductivityScoreResponse
from app.services.productivity_service import calculate_score

router = APIRouter(prefix="/productivity", tags=["Productivity"])


@router.post("/score", response_model=ProductivityScoreResponse)
def get_score(body: ProductivityScoreRequest):
    """Calculate a productivity score from caller-supplied counts."""
    return calculate_score(
        completed=body.completed,
        pending=body.pending,
        overdue=body.overdue,
        meetings_attended=body.meetings_attended,
        meetings_expected=body.meetings_expected,
    )


@router.get("/score", response_model=ProductivityScoreResponse)
async def get_my_score(current_user: User = Depends(get_current_user)):
    """Auto-calculate score from the authenticated user's tasks."""
    now   = datetime.now(timezone.utc)
    tasks: list[Task] = await repo.find_tasks_by_user(str(current_user.id), skip=0, limit=1000)

    completed = sum(1 for t in tasks if t.status == "completed")
    overdue   = sum(
        1 for t in tasks
        if t.status not in {"completed", "cancelled"}
        and t.dueDate is not None
        and t.dueDate.replace(tzinfo=timezone.utc) < now
    )
    pending   = sum(
        1 for t in tasks
        if t.status in {"pending", "in_progress"}
        and (t.dueDate is None or t.dueDate.replace(tzinfo=timezone.utc) >= now)
    )
    meetings_attended = sum(
        1 for t in tasks
        if t.category == "Meeting" and t.status == "completed"
    )
    meetings_expected = sum(
        1 for t in tasks if t.category == "Meeting"
    )

    return calculate_score(
        completed=completed,
        pending=pending,
        overdue=overdue,
        meetings_attended=meetings_attended,
        meetings_expected=meetings_expected,
    )
