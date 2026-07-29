from datetime import datetime, timezone
from beanie import Document, Indexed
from pydantic import EmailStr, Field


class User(Document):
    fullName: str
    email: Indexed(EmailStr, unique=True)
    password: str
    role: str = "user"
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updatedAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "users"
