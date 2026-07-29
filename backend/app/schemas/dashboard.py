from datetime import datetime
from pydantic import BaseModel


# ── Reused by schedule ────────────────────────────────────────────────────────

class ScheduledSlot(BaseModel):
    task_id:        str
    title:          str
    priority:       str
    category:       str
    start:          str
    end:            str
    duration_hours: float


class UnscheduledTask(BaseModel):
    task_id:  str
    title:    str
    priority: str
    reason:   str


class FreeSlot(BaseModel):
    start:          str
    end:            str
    duration_hours: float


class SuggestedSchedule(BaseModel):
    date:          str
    working_hours: dict
    scheduled:     list[ScheduledSlot]
    unscheduled:   list[UnscheduledTask]
    free_slots:    list[FreeSlot]


# ── Productivity score ────────────────────────────────────────────────────────

class ScoreBreakdownItem(BaseModel):
    ratio:  float
    points: float
    weight: int


class ProductivityScore(BaseModel):
    score:     int                              # 0–100
    grade:     str                              # Excellent / Good / Average …
    color:     str                              # hex colour for the grade
    breakdown: dict[str, ScoreBreakdownItem]


# ── Task lists ────────────────────────────────────────────────────────────────

class DashboardTask(BaseModel):
    id:            str
    title:         str
    priority:      str
    status:        str
    category:      str
    estimatedTime: float
    dueDate:       datetime | None


class CompletedTask(BaseModel):
    id:          str
    title:       str
    category:    str
    completedAt: datetime          # updatedAt when status flipped to completed


# ── Meetings ──────────────────────────────────────────────────────────────────

class DashboardMeeting(BaseModel):
    id:       str
    title:    str
    start:    str                  # "HH:MM"
    dueDate:  datetime


# ── Notifications ─────────────────────────────────────────────────────────────

class Notification(BaseModel):
    id:      str                   # deterministic: "<type>-<task_id>"
    type:    str                   # overdue | due_soon | meeting_soon | completed
    title:   str
    message: str
    time:    datetime
    read:    bool = False


# ── Summary stat-cards ────────────────────────────────────────────────────────

class DashboardSummary(BaseModel):
    total:             int
    pending:           int
    in_progress:       int
    completed:         int
    overdue:           int
    scheduled_today:   int
    unscheduled_today: int
    free_hours_today:  float


# ── Recommendations (embedded from RecommendationAgent) ─────────────────────

class DashboardRecommendation(BaseModel):
    title:    str
    message:  str
    priority: str        # high | medium | low
    tags:     list[str]


class DashboardRecommendations(BaseModel):
    daily_suggestion:     DashboardRecommendation
    focus_recommendation: DashboardRecommendation
    time_management:      DashboardRecommendation


# ── Top-level response ────────────────────────────────────────────────────────

class DashboardResponse(BaseModel):
    date:               str
    user:               str
    productivity:       ProductivityScore
    recommendations:    DashboardRecommendations
    completed_tasks:    list[CompletedTask]
    pending_tasks:      list[DashboardTask]
    upcoming_meetings:  list[DashboardMeeting]
    notifications:      list[Notification]
    suggested_schedule: SuggestedSchedule
    summary:            DashboardSummary
