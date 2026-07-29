from datetime import datetime, timezone
from beanie import PydanticObjectId
from app.models.user import User


async def create_user(fullName: str, email: str, password: str, role: str = "user") -> User:
    user = User(fullName=fullName, email=email, password=password, role=role)
    await user.insert()
    return user


async def find_by_email(email: str) -> User | None:
    return await User.find_one(User.email == email)


async def find_by_id(user_id: str) -> User | None:
    return await User.get(PydanticObjectId(user_id))


async def update_user(user_id: str, **fields) -> User | None:
    user = await find_by_id(user_id)
    if not user:
        return None
    fields["updatedAt"] = datetime.now(timezone.utc)
    await user.set(fields)
    return user


async def delete_user(user_id: str) -> bool:
    user = await find_by_id(user_id)
    if not user:
        return False
    await user.delete()
    return True
