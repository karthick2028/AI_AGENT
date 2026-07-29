from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.user import UserUpdate, UserResponse
from app.schemas.common import ResponseModel
from app.services.user_service import update_user
from app.auth.dependencies import get_current_user, get_verified_user
from app.models.user import User

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=ResponseModel[UserResponse])
async def read_me(current_user: User = Depends(get_current_user)):
    return ResponseModel(data=UserResponse.model_validate(current_user))


@router.patch("/me", response_model=ResponseModel[UserResponse])
async def update_me(
    data: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_verified_user),   # requires verified email
):
    user = await update_user(db, current_user.id, data)
    return ResponseModel(message="Profile updated", data=UserResponse.model_validate(user))
