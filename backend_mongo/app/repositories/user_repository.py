from typing import Optional
from beanie import PydanticObjectId
from app.models.user import User, UserRole


class UserRepository:

    @staticmethod
    async def get_by_id(user_id: str) -> Optional[User]:
        try:
            return await User.get(PydanticObjectId(user_id))
        except Exception:
            return None

    @staticmethod
    async def get_by_email(email: str) -> Optional[User]:
        return await User.find_one(User.email == email)

    @staticmethod
    async def get_by_username(username: str) -> Optional[User]:
        return await User.find_one(User.username == username)

    @staticmethod
    async def get_by_verification_token(token: str) -> Optional[User]:
        return await User.find_one(User.verification_token == token)

    @staticmethod
    async def get_by_reset_token(token: str) -> Optional[User]:
        return await User.find_one(User.reset_token == token)

    @staticmethod
    async def create(user: User) -> User:
        await user.insert()
        return user

    @staticmethod
    async def save(user: User) -> User:
        await user.save()
        return user

    @staticmethod
    async def list_all(skip: int = 0, limit: int = 20) -> list[User]:
        return await User.find_all().skip(skip).limit(limit).to_list()

    @staticmethod
    async def count_all() -> int:
        return await User.count()


user_repo = UserRepository()
