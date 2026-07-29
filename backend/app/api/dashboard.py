from datetime import date as date_type, datetime, timezone, timedelta
from fastapi import APIRouter, Depends, Query

from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.task import Task
from app.repositories import task_repository as repo
from app.agents.schedule_agent import plan_schedule
from app.agents.recommendation_agent import get_recommendations
from app.services.productivity_service import calculate_score
from app.schemas.dashboard import (
    DashboardResponse,
    DashboardSummary,
    DashboardTask,
    DashboardMeeting,
    DashboardRecommendation,
    DashboardRecommendations,
    CompletedTask,
    Notification,
    ProductivityScore,
    ScoreBreakdownItem,
    SuggestedSchedule,
    ScheduledSlot,
    UnscheduledTask,
    FreeSlot,
)

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

_MEETING_CATEGORIES = {"Meeting"}
_ACTIVE_STATUSES    = {"pending", "in_progress"}


# ── Helpers ───────────────────────────────────────────────────────────────────

def _utc(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def _hhmm(dt: datetime) -> str:
    return dt.strftime("%H:%M")


def _is_today(dt: datetime | None, today: date_type) -> bool:
    return dt is not None and _utc(dt).date() == today


def _is_upcoming(dt: datetime | None, today: date_type, days: int = 7) -> bool:
    if dt is None:
        return False
    delta = (_utc(dt).date() - today).days
    return 0 <= delta <= days


def _to_dashboard_task(t: Task) -> DashboardTask:
    return DashboardTask(
        id=str(t.id),
        title=t.title,
        priority=t.priority,
        status=t.status,
        category=t.category,
        estimatedTime=t.estimatedTime,
        dueDate=t.dueDate,
    )


def _to_completed_task(t: Task) -> CompletedTask:
    return CompletedTask(
        id=str(t.id),
        title=t.title,
        category=t.category,
        completedAt=t.updatedAt,
    )


def _to_meeting(t: Task) -> DashboardMeeting:
    return DashboardMeeting(
        id=str(t.id),
        title=t.title,
        start=_hhmm(_utc(t.dueDate)) if t.dueDate else "00:00",
        dueDate=_utc(t.dueDate),
    )


def _build_notifications(
    all_tasks: list[Task],
    now: datetime,
    today: date_type,
) -> list[Notification]:
    notes: list[Notification] = []

    for t in all_tasks:
        tid = str(t.id)
        due = _utc(t.dueDate) if t.dueDate else None

        if t.status in _ACTIVE_STATUSES and due and due < now:
            notes.append(Notification(
                id=f"overdue-{tid}",
                type="overdue",
                title="Task Overdue",
                message=f'"{t.title}" was due {due.strftime("%b %d")}',
                time=due,
            ))
        elif t.status in _ACTIVE_STATUSES and due and timedelta(0) <= (due - now) <= timedelta(hours=24):
            notes.append(Notification(
                id=f"due_soon-{tid}",
                type="due_soon",
                title="Due Soon",
                message=f'"{t.title}" is due at {_hhmm(due)}',
                time=due,
            ))

        if t.category in _MEETING_CATEGORIES and t.status not in {"cancelled", "completed"} \
                and due and timedelta(0) <= (due - now) <= timedelta(hours=2):
            notes.append(Notification(
                id=f"meeting_soon-{tid}",
                type="meeting_soon",
                title="Meeting Soon",
                message=f'"{t.title}" starts at {_hhmm(due)}',
                time=due,
            ))

        if t.status == "completed" and (now - _utc(t.updatedAt)) <= timedelta(hours=3):
            notes.append(Notification(
                id=f"completed-{tid}",
                type="completed",
                title="Task Completed",
                message=f'"{t.title}" was marked complete',
                time=_utc(t.updatedAt),
            ))

    notes.sort(key=lambda n: n.time, reverse=True)
    return notes[:20]


def _build_suggested_schedule(raw: dict) -> SuggestedSchedule:
    return SuggestedSchedule(
        date=raw["date"],
        working_hours=raw["working_hours"],
        scheduled=[ScheduledSlot(**s) for s in raw["scheduled"]],
        unscheduled=[UnscheduledTask(**u) for u in raw["unscheduled"]],
        free_slots=[FreeSlot(**f) for f in raw["free_slots"]],
    )


# ── Endpoint ──────────────────────────────────────────────────────────────────

@router.get("", response_model=DashboardResponse)
async def get_dashboard(
    target_date: str = Query(default=None, description="YYYY-MM-DD, defaults to today"),
    current_user: User = Depends(get_current_user),
):
    now   = datetime.now(timezone.utc)
    today = date_type.fromisoformat(target_date) if target_date else date_type.today()

    # ── 1. Fetch all tasks ────────────────────────────────────────────────────
    all_tasks = await repo.find_tasks_by_user(str(current_user.id), skip=0, limit=1000)

    # ── 2. Classify tasks ─────────────────────────────────────────────────────
    completed_tasks = [t for t in all_tasks if t.status == "completed"]
    overdue_tasks   = [
        t for t in all_tasks
        if t.status in _ACTIVE_STATUSES
        and t.dueDate is not None
        and _utc(t.dueDate) < now
    ]
    pending_tasks   = [
        t for t in all_tasks
        if t.status in _ACTIVE_STATUSES
        and (t.dueDate is None or _utc(t.dueDate) >= now)
    ]

    # ── 3. Productivity score (ProductivityService) ───────────────────────────
    meetings_attended = sum(1 for t in all_tasks if t.category in _MEETING_CATEGORIES and t.status == "completed")
    meetings_expected = sum(1 for t in all_tasks if t.category in _MEETING_CATEGORIES)

    raw_score = calculate_score(
        completed=len(completed_tasks),
        pending=len(pending_tasks),
        overdue=len(overdue_tasks),
        meetings_attended=meetings_attended,
        meetings_expected=meetings_expected,
    )
    productivity = ProductivityScore(
        score=raw_score["score"],
        grade=raw_score["grade"],
        color=raw_score["color"],
        breakdown={k: ScoreBreakdownItem(**v) for k, v in raw_score["breakdown"].items()},
    )

    # ── 4. Recommendations (RecommendationAgent) ──────────────────────────────
    meetings_today_count = sum(
        1 for t in all_tasks
        if t.category in _MEETING_CATEGORIES
        and t.status not in {"cancelled", "completed"}
        and t.dueDate is not None
        and _utc(t.dueDate).date() == today
    )
    high_priority_count = sum(1 for t in pending_tasks if t.priority == "high")

    raw_recs = await get_recommendations(
        score=raw_score["score"],
        pending=len(pending_tasks),
        overdue=len(overdue_tasks),
        meetings_today=meetings_today_count,
        high_priority=high_priority_count,
    )
    recommendations = DashboardRecommendations(
        daily_suggestion=DashboardRecommendation(**raw_recs["daily_suggestion"]),
        focus_recommendation=DashboardRecommendation(**raw_recs["focus_recommendation"]),
        time_management=DashboardRecommendation(**raw_recs["time_management"]),
    )

    # ── 5. Upcoming meetings (next 7 days, not cancelled) ─────────────────────
    upcoming_meetings = sorted(
        [_to_meeting(t) for t in all_tasks
         if t.category in _MEETING_CATEGORIES
         and _is_upcoming(t.dueDate, today, days=7)
         and t.status != "cancelled"],
        key=lambda m: m.dueDate,
    )

    # ── 6. Notifications ──────────────────────────────────────────────────────
    notifications = _build_notifications(all_tasks, now, today)

    # ── 7. Schedule agent (ScheduleAgent) ─────────────────────────────────────
    meetings_today_blocks = [
        {
            "title": t.title,
            "start": _hhmm(_utc(t.dueDate)),
            "end":   _hhmm(_utc(t.dueDate) + timedelta(hours=t.estimatedTime or 1.0)),
        }
        for t in all_tasks
        if t.category in _MEETING_CATEGORIES
        and _is_today(t.dueDate, today)
        and t.status != "cancelled"
        and t.dueDate is not None
    ]
    raw_schedule = await plan_schedule(
        tasks=[
            {"id": str(t.id), "title": t.title, "priority": t.priority,
             "category": t.category, "status": t.status, "estimatedTime": t.estimatedTime}
            for t in all_tasks
        ],
        meetings=meetings_today_blocks,
        target_date=str(today),
    )

    # ── 8. Summary ────────────────────────────────────────────────────────────
    summary = DashboardSummary(
        total=len(all_tasks),
        pending=sum(1 for t in all_tasks if t.status == "pending"),
        in_progress=sum(1 for t in all_tasks if t.status == "in_progress"),
        completed=len(completed_tasks),
        overdue=len(overdue_tasks),
        scheduled_today=len(raw_schedule["scheduled"]),
        unscheduled_today=len(raw_schedule["unscheduled"]),
        free_hours_today=round(sum(s["duration_hours"] for s in raw_schedule["free_slots"]), 2),
    )

    return DashboardResponse(
        date=str(today),
        user=current_user.fullName,
        productivity=productivity,
        recommendations=recommendations,
        completed_tasks=[_to_completed_task(t) for t in completed_tasks],
        pending_tasks=[_to_dashboard_task(t) for t in pending_tasks],
        upcoming_meetings=upcoming_meetings,
        notifications=notifications,
        suggested_schedule=_build_suggested_schedule(raw_schedule),
        summary=summary,
    )
