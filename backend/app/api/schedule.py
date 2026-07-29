from datetime import date as date_type
from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from app.auth.dependencies import get_current_user
from app.models.user import User
from app.repositories import task_repository as repo
from app.agents.schedule_agent import plan_schedule

router = APIRouter(prefix="/schedule", tags=["Schedule"])


class MeetingInput(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    start: str = Field(pattern=r"^\d{2}:\d{2}$")   # "HH:MM"
    end:   str = Field(pattern=r"^\d{2}:\d{2}$")   # "HH:MM"


class ScheduleRequest(BaseModel):
    meetings:   list[MeetingInput] = Field(default_factory=list)
    work_start: str = Field(default="09:00", pattern=r"^\d{2}:\d{2}$")
    work_end:   str = Field(default="18:00", pattern=r"^\d{2}:\d{2}$")


@router.get("/suggestions")
async def get_schedule_suggestions(
    target_date: str = Query(default=None, description="YYYY-MM-DD, defaults to today"),
    current_user: User = Depends(get_current_user),
):
    """
    Return a suggested schedule for the given date.

    Fetches the authenticated user's pending/in-progress tasks from MongoDB,
    passes them to the ScheduleAgent alongside any provided meetings, and
    returns a non-overlapping time-slot plan as JSON.

    Meetings and working-hour overrides can be supplied via the request body.
    """
    resolved_date = target_date or str(date_type.today())

    # Fetch all user tasks (up to 200) — agent handles status filtering
    db_tasks = await repo.find_tasks_by_user(str(current_user.id), skip=0, limit=200)

    tasks = [
        {
            "id":              str(t.id),
            "title":           t.title,
            "priority":        t.priority,
            "category":        t.category,
            "status":          t.status,
            "estimatedTime":   t.estimatedTime,
        }
        for t in db_tasks
    ]

    result = await plan_schedule(
        tasks=tasks,
        meetings=[],
        target_date=resolved_date,
    )

    return JSONResponse(content=result)


@router.post("/suggestions")
async def post_schedule_suggestions(
    body: ScheduleRequest,
    target_date: str = Query(default=None, description="YYYY-MM-DD, defaults to today"),
    current_user: User = Depends(get_current_user),
):
    """
    Same as GET but accepts meetings and working-hour overrides in the request body.
    """
    resolved_date = target_date or str(date_type.today())

    db_tasks = await repo.find_tasks_by_user(str(current_user.id), skip=0, limit=200)

    tasks = [
        {
            "id":            str(t.id),
            "title":         t.title,
            "priority":      t.priority,
            "category":      t.category,
            "status":        t.status,
            "estimatedTime": t.estimatedTime,
        }
        for t in db_tasks
    ]

    meetings = [m.model_dump() for m in body.meetings]

    result = await plan_schedule(
        tasks=tasks,
        meetings=meetings,
        target_date=resolved_date,
        work_start=body.work_start,
        work_end=body.work_end,
    )

    return JSONResponse(content=result)
