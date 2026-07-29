from datetime import datetime, timezone


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def paginate(skip: int, limit: int, max_limit: int = 100) -> tuple[int, int]:
    limit = min(limit, max_limit)
    skip = max(skip, 0)
    return skip, limit
