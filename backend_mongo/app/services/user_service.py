from datetime import datetime
from app.models.user import User, UserRole
from app.schemas.user import UserUpdate, UserRoleUpdate
from app.repositories import user_repo
from app.core.exceptions import NotFoundError, ConflictError


class UserService:

    async def get_by_id(self, user_id: str) -> User:
        user = await user_repo.get_by_id(user_id)
        if not user:
            raise NotFoundError("User")
        return user

    async def update_profile(self, user: User, data: UserUpdate) -> User:
        updates = data.model_dump(exclude_unset=True)
        if "email" in updates and updates["email"] != user.email:
            if await user_repo.get_by_email(updates["email"]):
                raise ConflictError("Email already in use")
            user.is_verified = False  # re-verify on email change

        for field, value in updates.items():
            setattr(user, field, value)
        user.updated_at = datetime.utcnow()
        return await user_repo.save(user)

    async def update_role(self, user_id: str, data: UserRoleUpdate) -> User:
        user = await self.get_by_id(user_id)
        user.role = data.role
        user.updated_at = datetime.utcnow()
        return await user_repo.save(user)

    async def set_active(self, user_id: str, *, active: bool) -> User:
        user = await self.get_by_id(user_id)
        user.is_active = active
        user.updated_at = datetime.utcnow()
        return await user_repo.save(user)

    async def list_users(self, page: int, page_size: int) -> tuple[list[User], int]:
        skip = (page - 1) * page_size
        users = await user_repo.list_all(skip=skip, limit=page_size)
        total = await user_repo.count_all()
        return users, total


user_service = UserService()
