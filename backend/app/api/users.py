from fastapi import APIRouter, Depends
from app.auth.dependencies import get_current_user, get_current_admin
from app.schemas.user import UserOut, UserUpdate
from app.repositories.user_repository import user_repo
from app.models.user import User
from app.core.responses import ok
from app.core.exceptions import NotFoundException

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserOut)
async def get_me(user: User = Depends(get_current_user)):
    return UserOut(
        id=str(user.id), email=user.email, username=user.username,
        full_name=user.full_name, role=user.role, is_active=user.is_active,
    )


@router.patch("/me")
async def update_me(data: UserUpdate, user: User = Depends(get_current_user)):
    updated = await user_repo.update(user, **data.model_dump(exclude_none=True))
    return ok(UserOut(
        id=str(updated.id), email=updated.email, username=updated.username,
        full_name=updated.full_name, role=updated.role, is_active=updated.is_active,
    ))


@router.get("/", dependencies=[Depends(get_current_admin)])
async def list_users(skip: int = 0, limit: int = 20):
    users = await user_repo.list_all(skip, limit)
    return ok([UserOut(
        id=str(u.id), email=u.email, username=u.username,
        full_name=u.full_name, role=u.role, is_active=u.is_active,
    ) for u in users])


@router.get("/{user_id}", dependencies=[Depends(get_current_admin)])
async def get_user(user_id: str):
    user = await user_repo.get_by_id(user_id)
    if not user:
        raise NotFoundException("User")
    return ok(UserOut(
        id=str(user.id), email=user.email, username=user.username,
        full_name=user.full_name, role=user.role, is_active=user.is_active,
    ))
