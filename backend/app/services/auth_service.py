from app.repositories.user_repository import user_repo
from app.auth.password import hash_password, verify_password
from app.auth.jwt import create_access_token, create_refresh_token
from app.schemas.user import UserRegister, TokenResponse
from app.core.exceptions import ConflictException, UnauthorizedException
from app.models.user import User


class AuthService:
    async def register(self, data: UserRegister) -> User:
        if await user_repo.get_by_email(data.email):
            raise ConflictException("Email already registered")
        if await user_repo.get_by_username(data.username):
            raise ConflictException("Username already taken")

        return await user_repo.create(
            email=data.email,
            username=data.username,
            hashed_password=hash_password(data.password),
            full_name=data.full_name,
        )

    async def login(self, email: str, password: str) -> TokenResponse:
        user = await user_repo.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            raise UnauthorizedException("Invalid email or password")
        if not user.is_active:
            raise UnauthorizedException("Account is disabled")

        return TokenResponse(
            access_token=create_access_token(str(user.id)),
            refresh_token=create_refresh_token(str(user.id)),
        )


auth_service = AuthService()
