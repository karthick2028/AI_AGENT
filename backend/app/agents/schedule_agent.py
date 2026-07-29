"""
Schedule Planning Agent
-----------------------
Accepts tasks and meetings for a given date, finds free time within the
working day, and recommends non-overlapping time slots for each task.

All logic is rule-based — no AI model is used.

Input contract
~~~~~~~~~~~~~~
tasks    : list of dicts  { id, title, priority, category, status, estimated_hours }
meetings : list of dicts  { title, start, end }   — "HH:MM" strings, same date
date     : str            "YYYY-MM-DD"
work_start / work_end : "HH:MM"  (defaults: "09:00" / "18:00")

Output contract
~~~~~~~~~~~~~~~
{
  "date":          "YYYY-MM-DD",
  "working_hours": { "start": "HH:MM", "end": "HH:MM" },
  "scheduled":     [ { "task_id", "title", "priority", "category",
                        "start", "end", "duration_hours" } ],
  "unscheduled":   [ { "task_id", "title", "priority", "reason" } ],
  "free_slots":    [ { "start", "end", "duration_hours" } ]
}
"""

from __future__ import annotations

from datetime import date

from app.agents.base_agent import BaseAgent

# ── constants ─────────────────────────────────────────────────────────────────

_DEFAULT_WORK_START = "09:00"
_DEFAULT_WORK_END   = "18:00"
_DEFAULT_TASK_HOURS = 1.0          # fallback when estimated_hours is 0 or missing
_MIN_SLOT_MINUTES   = 15           # ignore free gaps shorter than this

_PRIORITY_ORDER = {"high": 0, "medium": 1, "low": 2}
_SKIP_STATUSES  = {"completed", "cancelled"}


# ── helpers ───────────────────────────────────────────────────────────────────

def _to_minutes(hhmm: str) -> int:
    """'HH:MM'  →  total minutes since midnight."""
    h, m = hhmm.split(":")
    return int(h) * 60 + int(m)


def _to_hhmm(minutes: int) -> str:
    """Total minutes since midnight  →  'HH:MM'."""
    minutes = max(0, min(minutes, 23 * 60 + 59))
    return f"{minutes // 60:02d}:{minutes % 60:02d}"


def _merge_blocks(blocks: list[tuple[int, int]]) -> list[tuple[int, int]]:
    """Sort and merge overlapping/adjacent [start, end) minute blocks."""
    if not blocks:
        return []
    sorted_blocks = sorted(blocks, key=lambda b: b[0])
    merged: list[tuple[int, int]] = [sorted_blocks[0]]
    for start, end in sorted_blocks[1:]:
        if start <= merged[-1][1]:                  # overlaps or touches
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
        else:
            merged.append((start, end))
    return merged


def _free_slots(
    work_start: int,
    work_end: int,
    blocked: list[tuple[int, int]],
) -> list[tuple[int, int]]:
    """Return free (start, end) minute pairs within the working window."""
    free: list[tuple[int, int]] = []
    cursor = work_start
    for b_start, b_end in blocked:
        b_start = max(b_start, work_start)
        b_end   = min(b_end,   work_end)
        if b_start > cursor:
            free.append((cursor, b_start))
        cursor = max(cursor, b_end)
    if cursor < work_end:
        free.append((cursor, work_end))
    return [(s, e) for s, e in free if e - s >= _MIN_SLOT_MINUTES]


# ── core scheduling logic ─────────────────────────────────────────────────────

def _build_schedule(
    tasks: list[dict],
    meetings: list[dict],
    target_date: str,
    work_start: str,
    work_end: str,
) -> dict:
    ws = _to_minutes(work_start)
    we = _to_minutes(work_end)

    # 1. Build blocked intervals from meetings
    meeting_blocks: list[tuple[int, int]] = []
    for m in meetings:
        try:
            ms, me = _to_minutes(m["start"]), _to_minutes(m["end"])
            if ms < me:
                meeting_blocks.append((ms, me))
        except (KeyError, ValueError):
            continue
    blocked = _merge_blocks(meeting_blocks)

    # 2. Compute initial free slots
    available = _free_slots(ws, we, blocked)

    # 3. Filter and sort tasks: skip done/cancelled, sort by priority then title
    pending = [
        t for t in tasks
        if t.get("status", "pending") not in _SKIP_STATUSES
    ]
    pending.sort(key=lambda t: (
        _PRIORITY_ORDER.get(t.get("priority", "medium").lower(), 1),
        t.get("title", ""),
    ))

    # 4. Greedily assign tasks to free slots
    scheduled:   list[dict] = []
    unscheduled: list[dict] = []

    # Work with a mutable copy of free slots as (start, remaining_minutes)
    slot_pool: list[list[int]] = [[s, e] for s, e in available]  # [start, end]

    for task in pending:
        raw_hours   = task.get("estimated_hours") or task.get("estimatedTime") or _DEFAULT_TASK_HOURS
        need_mins   = max(_MIN_SLOT_MINUTES, int(float(raw_hours) * 60))
        task_id     = str(task.get("id") or task.get("_id") or "")
        title       = task.get("title", "Untitled")
        priority    = task.get("priority", "medium")
        category    = task.get("category", "Other")

        placed = False
        for slot in slot_pool:
            slot_start, slot_end = slot
            gap = slot_end - slot_start
            if gap >= need_mins:
                alloc_end = slot_start + need_mins
                scheduled.append({
                    "task_id":        task_id,
                    "title":          title,
                    "priority":       priority,
                    "category":       category,
                    "start":          _to_hhmm(slot_start),
                    "end":            _to_hhmm(alloc_end),
                    "duration_hours": round(need_mins / 60, 2),
                })
                slot[0] = alloc_end          # shrink slot from the front
                placed = True
                break

        if not placed:
            unscheduled.append({
                "task_id":  task_id,
                "title":    title,
                "priority": priority,
                "reason":   "No free slot long enough to fit this task today.",
            })

    # 5. Remaining free time after scheduling
    remaining_free = [
        {
            "start":          _to_hhmm(s),
            "end":            _to_hhmm(e),
            "duration_hours": round((e - s) / 60, 2),
        }
        for s, e in slot_pool
        if e - s >= _MIN_SLOT_MINUTES
    ]

    return {
        "date":          target_date,
        "working_hours": {"start": work_start, "end": work_end},
        "scheduled":     scheduled,
        "unscheduled":   unscheduled,
        "free_slots":    remaining_free,
    }


# ── agent ─────────────────────────────────────────────────────────────────────

class ScheduleAgent(BaseAgent):
    """
    Rule-based agent that plans a day schedule by fitting tasks into the
    free gaps between meetings within a defined working window.
    """

    def __init__(self):
        super().__init__(name="ScheduleAgent", config={})

    async def run(self, payload: dict) -> dict:  # type: ignore[override]
        tasks       = payload.get("tasks",      [])
        meetings    = payload.get("meetings",   [])
        target_date = payload.get("date",       str(date.today()))
        work_start  = payload.get("work_start", _DEFAULT_WORK_START)
        work_end    = payload.get("work_end",   _DEFAULT_WORK_END)
        return _build_schedule(tasks, meetings, target_date, work_start, work_end)

    async def execute(self, payload: dict) -> dict:  # type: ignore[override]
        """Override to accept a dict payload instead of a plain string."""
        summary = f"date={payload.get('date')} tasks={len(payload.get('tasks', []))} "\
                  f"meetings={len(payload.get('meetings', []))}"
        self.logger.info("Agent '%s' starting: %s", self.name, summary)
        try:
            result = await self.run(payload)
            self.logger.info("Agent '%s' completed", self.name)
            return result
        except Exception as exc:
            self.logger.error("Agent '%s' failed: %s", self.name, exc)
            raise


# ── convenience wrapper ───────────────────────────────────────────────────────

async def plan_schedule(
    tasks: list[dict],
    meetings: list[dict],
    target_date: str | None = None,
    work_start: str = _DEFAULT_WORK_START,
    work_end: str   = _DEFAULT_WORK_END,
) -> dict:
    """Plan a day schedule without manually instantiating the agent."""
    agent = ScheduleAgent()
    return await agent.execute({
        "tasks":      tasks,
        "meetings":   meetings,
        "date":       target_date or str(date.today()),
        "work_start": work_start,
        "work_end":   work_end,
    })
