from pydantic import BaseModel
from typing import Any, Generic, TypeVar

T = TypeVar("T")


class ResponseSchema(BaseModel, Generic[T]):
    success: bool = True
    message: str = "OK"
    data: T | None = None


class PaginatedResponse(BaseModel, Generic[T]):
    success: bool = True
    message: str = "OK"
    data: list[T] = []
    total: int = 0
    page: int = 1
    per_page: int = 20
    pages: int = 0


class ErrorResponse(BaseModel):
    success: bool = False
    message: str
    detail: Any = None
