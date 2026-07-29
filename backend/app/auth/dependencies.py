from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from beanie import PydanticObjectId
from app.auth.jwt import verify_token
from app.core.exceptions import UnauthorizedException
from app.models.user import User

_bearer = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
) -> User:
    try:
        payload = verify_token(credentials.credentials)
    except ValueError as e:
        raise UnauthorizedException(str(e))

    user_id: str | None = payload.get("sub")
    if not user_id:
        raise UnauthorizedException()

    user = await User.get(PydanticObjectId(user_id))
    if not user:
        raise UnauthorizedException("User not found")
    return user
