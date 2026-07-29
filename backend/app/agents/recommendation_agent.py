"""
Recommendation Agent
────────────────────
Pure rule-based engine.  No AI model, no I/O.

Inputs
──────
  score          int   0–100   productivity score
  pending        int   ≥0      active (non-overdue) pending tasks
  overdue        int   ≥0      tasks past their due date
  meetings_today int   ≥0      meetings scheduled for today
  high_priority  int   ≥0      pending tasks with priority = high

Outputs  (3 typed recommendations)
───────────────────────────────────
  daily_suggestion      — what to focus on today
  focus_recommendation  — how to direct deep-work attention
  time_management       — how to structure the day's time

Each recommendation carries:
  title    str
  message  str
  priority str   high | medium | low
  tags     list[str]
"""

from __future__ import annotations
from app.agents.base_agent import BaseAgent


# ── Thresholds ────────────────────────────────────────────────────────────────

class _T:
    SCORE_EXCELLENT  = 85
    SCORE_GOOD       = 65
    SCORE_AVERAGE    = 45

    PENDING_HIGH     = 10
    PENDING_MEDIUM   = 5

    OVERDUE_CRITICAL = 5
    OVERDUE_HIGH     = 2
    OVERDUE_LOW      = 1

    MEETINGS_HEAVY   = 4
    MEETINGS_MEDIUM  = 2

    HIGH_PRI_URGENT  = 3
    HIGH_PRI_NOTABLE = 1


# ── Rule tables ───────────────────────────────────────────────────────────────

def _daily_suggestion(
    score: int,
    pending: int,
    overdue: int,
    meetings_today: int,
    high_priority: int,
) -> dict:
    # Overdue tasks dominate — clear the backlog first
    if overdue >= _T.OVERDUE_CRITICAL:
        return {
            "title":    "Clear Your Overdue Backlog",
            "message":  f"You have {overdue} overdue tasks. Dedicate the first 2 hours today exclusively to resolving them before taking on anything new.",
            "priority": "high",
            "tags":     ["overdue", "backlog", "urgent"],
        }
    if overdue >= _T.OVERDUE_HIGH:
        return {
            "title":    "Address Overdue Tasks First",
            "message":  f"{overdue} tasks are past their deadline. Tackle them before your first meeting to prevent further slippage.",
            "priority": "high",
            "tags":     ["overdue", "deadline"],
        }

    # Heavy meeting day — protect focus time
    if meetings_today >= _T.MEETINGS_HEAVY:
        return {
            "title":    "Protect Your Focus Windows",
            "message":  f"You have {meetings_today} meetings today. Block 30-minute buffers between them for notes and follow-ups, and guard at least one 90-minute deep-work slot.",
            "priority": "high",
            "tags":     ["meetings", "focus", "calendar"],
        }

    # High-priority pile-up
    if high_priority >= _T.HIGH_PRI_URGENT:
        return {
            "title":    "Prioritise High-Impact Work",
            "message":  f"{high_priority} high-priority tasks are waiting. Start with the one that unblocks others or has the nearest deadline.",
            "priority": "high",
            "tags":     ["priority", "impact"],
        }

    # Large pending queue
    if pending >= _T.PENDING_HIGH:
        return {
            "title":    "Reduce Your Task Queue",
            "message":  f"Your queue has {pending} pending tasks. Pick the 3 most important ones and commit to finishing them today.",
            "priority": "medium",
            "tags":     ["queue", "focus"],
        }

    # Score is low despite manageable load
    if score < _T.SCORE_AVERAGE:
        return {
            "title":    "Rebuild Momentum",
            "message":  "Your productivity score is below average. Start with one small, completable task to build momentum before tackling larger work.",
            "priority": "medium",
            "tags":     ["momentum", "score"],
        }

    # Moderate pending
    if pending >= _T.PENDING_MEDIUM:
        return {
            "title":    "Steady Progress Day",
            "message":  f"You have {pending} tasks in flight. Work through them in priority order and aim to close at least 3 by end of day.",
            "priority": "medium",
            "tags":     ["progress", "steady"],
        }

    # Everything looks good
    return {
        "title":    "Maintain Your Streak",
        "message":  "Your workload is well-managed. Use today to get ahead — tackle a stretch goal or invest time in a longer-horizon project.",
        "priority": "low",
        "tags":     ["streak", "proactive"],
    }


def _focus_recommendation(
    score: int,
    pending: int,
    overdue: int,
    meetings_today: int,
    high_priority: int,
) -> dict:
    # Overdue tasks need single-minded attention
    if overdue >= _T.OVERDUE_HIGH:
        return {
            "title":    "Single-Task on Overdue Items",
            "message":  "Close all notifications and work on one overdue task at a time. Do not switch until each is resolved or explicitly delegated.",
            "priority": "high",
            "tags":     ["deep-work", "overdue", "single-tasking"],
        }

    # Meeting-heavy day fragments focus
    if meetings_today >= _T.MEETINGS_HEAVY:
        return {
            "title":    "Async-First Focus Mode",
            "message":  "With a packed meeting schedule, defer non-urgent messages until after 17:00. Use calendar gaps for heads-down work only.",
            "priority": "high",
            "tags":     ["async", "meetings", "deep-work"],
        }

    # High-priority tasks need deep work
    if high_priority >= _T.HIGH_PRI_NOTABLE:
        return {
            "title":    "Deep Work on High-Priority Tasks",
            "message":  "Schedule a 90-minute uninterrupted block for your top high-priority task. Silence notifications and set your status to busy.",
            "priority": "high",
            "tags":     ["deep-work", "high-priority", "flow"],
        }

    # Good score — sustain the approach
    if score >= _T.SCORE_EXCELLENT:
        return {
            "title":    "Sustain Your Focus Rhythm",
            "message":  "You're performing well. Continue using time-blocking and take a 10-minute break every 90 minutes to maintain peak concentration.",
            "priority": "low",
            "tags":     ["rhythm", "time-blocking", "breaks"],
        }

    if score >= _T.SCORE_GOOD:
        return {
            "title":    "Sharpen Your Focus",
            "message":  "Group similar tasks together to reduce context-switching. Aim for two 60-minute focused sessions before lunch.",
            "priority": "medium",
            "tags":     ["batching", "context-switching"],
        }

    # Below-average score with pending work
    if pending >= _T.PENDING_MEDIUM:
        return {
            "title":    "Reduce Context Switching",
            "message":  "Too many open tasks dilute focus. Pick your top 3 for today, close everything else, and work sequentially.",
            "priority": "medium",
            "tags":     ["context-switching", "prioritisation"],
        }

    return {
        "title":    "Maintain Consistent Focus",
        "message":  "Use the Pomodoro technique — 25 minutes of focused work followed by a 5-minute break — to stay sharp throughout the day.",
        "priority": "low",
        "tags":     ["pomodoro", "consistency"],
    }


def _time_management(
    score: int,
    pending: int,
    overdue: int,
    meetings_today: int,
    high_priority: int,
) -> dict:
    # Critical overdue + heavy meetings = time crisis
    if overdue >= _T.OVERDUE_HIGH and meetings_today >= _T.MEETINGS_MEDIUM:
        return {
            "title":    "Emergency Time Triage",
            "message":  "You have overdue tasks AND a heavy meeting load. Immediately reschedule or decline any non-essential meetings to free at least 2 hours for overdue work.",
            "priority": "high",
            "tags":     ["triage", "meetings", "overdue", "reschedule"],
        }

    # Heavy meetings alone
    if meetings_today >= _T.MEETINGS_HEAVY:
        return {
            "title":    "Meeting-Day Time Strategy",
            "message":  f"With {meetings_today} meetings, batch all admin tasks (email, Slack) into two 20-minute windows — morning and afternoon — to avoid constant interruptions.",
            "priority": "high",
            "tags":     ["meetings", "batching", "admin"],
        }

    # Large overdue pile
    if overdue >= _T.OVERDUE_CRITICAL:
        return {
            "title":    "Time-Box Overdue Recovery",
            "message":  "Allocate the first 2 hours strictly to overdue tasks. Set a timer — when it ends, move on regardless of completion to avoid over-investing in one item.",
            "priority": "high",
            "tags":     ["time-boxing", "overdue", "recovery"],
        }

    # Large pending queue
    if pending >= _T.PENDING_HIGH:
        return {
            "title":    "Apply the 2-Minute Rule",
            "message":  f"With {pending} pending tasks, handle anything completable in under 2 minutes immediately. Batch the rest into focused 45-minute work blocks.",
            "priority": "medium",
            "tags":     ["2-minute-rule", "batching", "queue"],
        }

    # High-priority tasks need protected time
    if high_priority >= _T.HIGH_PRI_NOTABLE:
        return {
            "title":    "Front-Load High-Priority Work",
            "message":  "Schedule your most important tasks in the first 3 hours of the day when cognitive energy is highest. Reserve afternoons for meetings and admin.",
            "priority": "medium",
            "tags":     ["front-loading", "energy", "scheduling"],
        }

    # Excellent score — optimise further
    if score >= _T.SCORE_EXCELLENT:
        return {
            "title":    "Invest in Strategic Work",
            "message":  "Your schedule is healthy. Use the extra capacity to work on a high-value, long-horizon task that rarely gets attention during busy weeks.",
            "priority": "low",
            "tags":     ["strategic", "capacity", "long-term"],
        }

    # Average performer
    if score < _T.SCORE_AVERAGE:
        return {
            "title":    "Reset with a Daily Plan",
            "message":  "Spend 10 minutes each morning writing down your top 3 tasks and their time estimates. A written plan reduces decision fatigue and improves follow-through.",
            "priority": "medium",
            "tags":     ["planning", "daily-review", "decision-fatigue"],
        }

    return {
        "title":    "Use Time-Blocking",
        "message":  "Assign every task a specific time slot on your calendar. Treat those blocks like meetings — non-negotiable commitments to yourself.",
        "priority": "low",
        "tags":     ["time-blocking", "calendar", "commitment"],
    }


# ── Agent ─────────────────────────────────────────────────────────────────────

class RecommendationAgent(BaseAgent):
    """Rule-based agent that returns three productivity recommendations."""

    def __init__(self):
        super().__init__(name="RecommendationAgent", config={})

    async def run(self, payload: dict) -> dict:  # type: ignore[override]
        score          = max(0, min(100, int(payload.get("score",          0))))
        pending        = max(0, int(payload.get("pending",        0)))
        overdue        = max(0, int(payload.get("overdue",        0)))
        meetings_today = max(0, int(payload.get("meetings_today", 0)))
        high_priority  = max(0, int(payload.get("high_priority",  0)))

        return {
            "score":          score,
            "pending":        pending,
            "overdue":        overdue,
            "meetings_today": meetings_today,
            "high_priority":  high_priority,
            "daily_suggestion":     _daily_suggestion(score, pending, overdue, meetings_today, high_priority),
            "focus_recommendation": _focus_recommendation(score, pending, overdue, meetings_today, high_priority),
            "time_management":      _time_management(score, pending, overdue, meetings_today, high_priority),
        }

    async def execute(self, payload: dict) -> dict:  # type: ignore[override]
        self.logger.info(
            "Agent '%s' — score=%s pending=%s overdue=%s meetings=%s high_pri=%s",
            self.name,
            payload.get("score"), payload.get("pending"), payload.get("overdue"),
            payload.get("meetings_today"), payload.get("high_priority"),
        )
        try:
            result = await self.run(payload)
            self.logger.info("Agent '%s' completed", self.name)
            return result
        except Exception as exc:
            self.logger.error("Agent '%s' failed: %s", self.name, exc)
            raise


# ── Convenience wrapper ───────────────────────────────────────────────────────

async def get_recommendations(
    score: int,
    pending: int,
    overdue: int,
    meetings_today: int,
    high_priority: int,
) -> dict:
    agent = RecommendationAgent()
    return await agent.execute({
        "score":          score,
        "pending":        pending,
        "overdue":        overdue,
        "meetings_today": meetings_today,
        "high_priority":  high_priority,
    })
