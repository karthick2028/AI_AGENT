"""
Rule-based productivity score engine.

Scoring model
─────────────────────────────────────────────────────────────
Component            Weight   Logic
─────────────────────────────────────────────────────────────
Completion rate       +40 pts  completed / total
Overdue penalty       -25 pts  overdue   / total  (negative)
Pending load          -15 pts  pending   / total  (negative)
Meeting attendance    +20 pts  attended  / expected, capped at 1

Raw sum clamped to [0, 100] and rounded to nearest integer.

Grade thresholds
─────────────────────────────────────────────────────────────
90–100  Excellent
75–89   Good
55–74   Average
35–54   Below Average
 0–34   Poor
"""

_GRADES = [
    (90, "Excellent",     "#4ADE80"),
    (75, "Good",          "#3B82F6"),
    (55, "Average",       "#FACC15"),
    (35, "Below Average", "#F97316"),
    ( 0, "Poor",          "#F87171"),
]

_W_COMPLETION = 40
_W_OVERDUE    = -25
_W_PENDING    = -15
_W_MEETINGS   = 20


def _grade(score: int) -> tuple[str, str]:
    for threshold, label, color in _GRADES:
        if score >= threshold:
            return label, color
    return _GRADES[-1][1], _GRADES[-1][2]


def calculate_score(
    completed: int,
    pending: int,
    overdue: int,
    meetings_attended: int,
    meetings_expected: int,
) -> dict:
    total = completed + pending + overdue
    me    = meetings_expected or meetings_attended   # avoid div-by-zero

    completion_ratio = completed / total if total else 0.0
    overdue_ratio    = overdue   / total if total else 0.0
    pending_ratio    = pending   / total if total else 0.0
    meeting_ratio    = min(meetings_attended / me, 1.0) if me else 0.0

    raw = (
        completion_ratio * _W_COMPLETION
        + overdue_ratio  * _W_OVERDUE
        + pending_ratio  * _W_PENDING
        + meeting_ratio  * _W_MEETINGS
    )
    score         = round(min(100, max(0, raw)))
    grade, color  = _grade(score)

    return {
        "score": score,
        "grade": grade,
        "color": color,
        "breakdown": {
            "completion": {"ratio": round(completion_ratio, 4), "points": round(completion_ratio * _W_COMPLETION, 2), "weight": _W_COMPLETION},
            "overdue":    {"ratio": round(overdue_ratio,    4), "points": round(overdue_ratio    * _W_OVERDUE,    2), "weight": _W_OVERDUE},
            "pending":    {"ratio": round(pending_ratio,    4), "points": round(pending_ratio    * _W_PENDING,    2), "weight": _W_PENDING},
            "meetings":   {"ratio": round(meeting_ratio,    4), "points": round(meeting_ratio    * _W_MEETINGS,   2), "weight": _W_MEETINGS},
        },
        "inputs": {
            "completed":         completed,
            "pending":           pending,
            "overdue":           overdue,
            "meetings_attended": meetings_attended,
            "meetings_expected": me,
        },
    }
