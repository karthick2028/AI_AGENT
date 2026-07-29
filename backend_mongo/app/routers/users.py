from fastapi import APIRouter, Depends, Query
from app.schemas.user import UserResponse
from app.schemas.common import PaginatedResponse
from app.services.user_service import user_service
from app.auth.dependencies import get_current_admin
from app.models.user import User
from app.utils.serializers import user_to_response

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("", response_model=PaginatedResponse[UserResponse])
async def list_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    _: User = Depends(get_current_admin),
):
    """[Admin] List all users with pagination."""
    users, total = await user_service.list_users(page, page_size)
    return PaginatedResponse(
        total=total,
        page=page,
        page_size=page_size,
        has_next=(page * page_size) < total,
        data=[user_to_response(u) for u in users],
    )


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: str, _: User = Depends(get_current_admin)):
    """[Admin] Get a specific user by ID."""
    user = await user_service.get_by_id(user_id)
    return user_to_response(user)
