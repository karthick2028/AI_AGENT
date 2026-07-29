from datetime import datetime
from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    fullName: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)
    role: str = "user"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    fullName: str
    email: EmailStr
    role: str
    createdAt: datetime
    updatedAt: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    fullName: str | None = Field(default=None, min_length=1, max_length=100)
    role: str | None = None
