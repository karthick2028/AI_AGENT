from app.agents.base_agent import BaseAgent

# ── Keyword maps ──────────────────────────────────────────────────────────────

_CATEGORY_KEYWORDS: dict[str, list[str]] = {
    "Study":    ["study", "learn", "read", "research", "course", "exam", "assignment",
                 "lecture", "tutorial", "practice", "revision", "homework"],
    "Work":     ["work", "office", "client", "email", "report", "presentation",
                 "deadline", "sprint", "review", "deploy", "release", "ticket"],
    "Meeting":  ["meeting", "call", "standup", "sync", "interview", "discussion",
                 "conference", "zoom", "teams", "agenda", "minutes"],
    "Project":  ["project", "build", "develop", "implement", "design", "architecture",
                 "feature", "milestone", "launch", "prototype", "mvp"],
    "Personal": ["personal", "health", "gym", "exercise", "family", "shopping",
                 "appointment", "doctor", "travel", "hobby", "clean", "cook"],
}

_HIGH_KEYWORDS: list[str] = ["urgent", "critical", "asap", "immediately", "important",
                              "deadline", "priority", "blocker", "emergency", "must"]
_LOW_KEYWORDS:  list[str] = ["someday", "optional", "whenever", "low", "minor",
                              "eventually", "nice to have", "backlog", "later"]

# Base hours per category
_BASE_HOURS: dict[str, float] = {
    "Study":    3.0,
    "Work":     2.0,
    "Meeting":  1.0,
    "Project":  5.0,
    "Personal": 1.5,
    "Other":    2.0,
}

# (max_word_count, multiplier)
_COMPLEXITY: list[tuple[int, float]] = [
    (10, 0.5),
    (30, 1.0),
    (60, 1.5),
    (999, 2.0),
]


def _tokens(text: str) -> set[str]:
    return set(text.lower().replace(",", " ").replace(".", " ").split())


def _categorize(tokens: set[str]) -> str:
    scores = {cat: sum(1 for kw in kws if kw in tokens)
              for cat, kws in _CATEGORY_KEYWORDS.items()}
    best = max(scores, key=lambda c: scores[c])
    return best if scores[best] > 0 else "Other"


def _prioritize(tokens: set[str]) -> str:
    if any(kw in tokens for kw in _HIGH_KEYWORDS):
        return "High"
    if any(kw in tokens for kw in _LOW_KEYWORDS):
        return "Low"
    return "Medium"


def _estimate_hours(category: str, word_count: int) -> float:
    base = _BASE_HOURS.get(category, 2.0)
    multiplier = next(m for limit, m in _COMPLEXITY if word_count <= limit)
    return round(base * multiplier, 1)


# ── Agent ─────────────────────────────────────────────────────────────────────

class TaskAgent(BaseAgent):
    """Rule-based agent that analyzes a task and returns structured metadata."""

    def __init__(self):
        super().__init__(name="TaskAgent", config={})

    async def run(self, task_description: str) -> dict:
        # task_description is expected as "title|description"
        parts = task_description.split("|", 1)
        title       = parts[0].strip()
        description = parts[1].strip() if len(parts) > 1 else ""

        combined   = f"{title} {description}"
        tokens     = _tokens(combined)
        word_count = len(combined.split())

        category = _categorize(tokens)
        priority = _prioritize(tokens)

        return {
            "title":            title,
            "description":      description,
            "priority":         priority,
            "estimated_hours":  _estimate_hours(category, word_count),
            "category":         category,
        }


async def analyze_task(title: str, description: str = "") -> dict:
    """Convenience wrapper — analyze a task without manually instantiating the agent."""
    agent = TaskAgent()
    return await agent.execute(f"{title}|{description}")
