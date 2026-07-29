from app.repositories import user_repository as repo
from app.schemas.user import UserCreate, UserLogin, UserUpdate, UserResponse
from app.auth.password import hash_password, verify_password
from app.auth.jwt import create_access_token
from app.core.exceptions import (
    ConflictException,
    UnauthorizedException,
    NotFoundException,
    BadRequestException,
)
from app.models.user import User


def _to_response(user: User) -> UserResponse:
    return UserResponse(
        id=str(user.id),
        fullName=user.fullName,
        email=user.email,
        role=user.role,
        createdAt=user.createdAt,
        updatedAt=user.updatedAt,
    )


async def register_user(data: UserCreate) -> UserResponse:
    if await repo.find_by_email(data.email):
        raise ConflictException("Email already registered")
    user = await repo.create_user(
        fullName=data.fullName,
        email=data.email,
        password=hash_password(data.password),
        role=data.role,
    )
    return _to_response(user)


async def login_user(data: UserLogin) -> dict:
    user = await repo.find_by_email(data.email)
    if not user or not verify_password(data.password, user.password):
        raise UnauthorizedException("Invalid email or password")
    token = create_access_token(subject=str(user.id))
    return {"access_token": token, "token_type": "bearer"}


async def get_user(user_id: str) -> UserResponse:
    user = await repo.find_by_id(user_id)
    if not user:
        raise NotFoundException("User")
    return _to_response(user)


async def update_user(user_id: str, data: UserUpdate) -> UserResponse:
    fields = data.model_dump(exclude_none=True)
    if not fields:
        raise BadRequestException("No fields provided for update")
    user = await repo.update_user(user_id, **fields)
    if not user:
        raise NotFoundException("User")
    return _to_response(user)


async def delete_user(user_id: str) -> None:
    deleted = await repo.delete_user(user_id)
    if not deleted:
        raise NotFoundException("User")
