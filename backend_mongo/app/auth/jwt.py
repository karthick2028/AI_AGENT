from datetime import datetime, timedelta, timezone
from typing import Optional
import jwt
from app.config import settings
from app.schemas.auth import TokenPayload


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _encode(payload: dict) -> str:
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def _decode(token: str) -> Optional[dict]:
    try:
        return jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
    except jwt.PyJWTError:
        return None


def create_access_token(subject: str) -> str:
    exp = _now() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return _encode({"sub": subject, "type": "access", "exp": exp})


def create_refresh_token(subject: str) -> str:
    exp = _now() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    return _encode({"sub": subject, "type": "refresh", "exp": exp})


def create_reset_token(subject: str) -> str:
    """1-hour password-reset token."""
    exp = _now() + timedelta(hours=1)
    return _encode({"sub": subject, "type": "reset", "exp": exp})


def create_verification_token(subject: str) -> str:
    """24-hour email-verification token."""
    exp = _now() + timedelta(hours=24)
    return _encode({"sub": subject, "type": "verify", "exp": exp})


def decode_token(token: str) -> Optional[TokenPayload]:
    data = _decode(token)
    if not data:
        return None
    try:
        return TokenPayload(**data)
    except Exception:
        return None


def refresh_token_expires_at() -> datetime:
    return _now() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
