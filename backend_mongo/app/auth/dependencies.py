from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from app.models.user import User, UserRole
from app.auth.jwt import decode_token
from app.core.exceptions import UnauthorizedError, ForbiddenError

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


async def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    payload = decode_token(token)
    if not payload or payload.type != "access":
        raise UnauthorizedError("Invalid or expired access token")

    user = await User.get(payload.sub)
    if not user:
        raise UnauthorizedError("User not found")
    if not user.is_active:
        raise ForbiddenError("Account is disabled")
    return user


async def get_verified_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_verified:
        raise ForbiddenError("Email address not verified")
    return current_user


async def get_current_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != UserRole.ADMIN and not current_user.is_superuser:
        raise ForbiddenError("Admin privileges required")
    return current_user


async def get_current_superuser(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_superuser:
        raise ForbiddenError("Superuser privileges required")
    return current_user


def require_roles(*roles: UserRole):
    """Dependency factory — accepts any of the listed roles."""
    async def _guard(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in roles and not current_user.is_superuser:
            raise ForbiddenError(
                f"Required role(s): {', '.join(r.value for r in roles)}"
            )
        return current_user
    return _guard
