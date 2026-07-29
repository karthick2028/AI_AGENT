"""
AuthService — all authentication business logic.
Repositories handle data access; this layer handles rules.
"""
from datetime import datetime, timezone
from app.models.user import User, UserRole
from app.models.token import RefreshToken
from app.schemas.user import UserCreate
from app.repositories import user_repo, token_repo
from app.auth.jwt import (
    create_access_token, create_refresh_token,
    create_reset_token, create_verification_token,
    decode_token, refresh_token_expires_at,
)
from app.core.security import hash_password, verify_password
from app.core.exceptions import (
    ConflictError, UnauthorizedError, ForbiddenError,
    NotFoundError, BadRequestError, UnprocessableError,
)
from app.core.logging import logger


class AuthService:

    # ── Registration ──────────────────────────────────────────────────────────

    async def register(self, data: UserCreate) -> User:
        if await user_repo.get_by_email(data.email):
            raise ConflictError("Email already registered")
        if await user_repo.get_by_username(data.username):
            raise ConflictError("Username already taken")

        verification_token = create_verification_token(data.email)
        user = User(
            email=data.email,
            username=data.username,
            hashed_password=hash_password(data.password),
            full_name=data.full_name,
            role=data.role,
            verification_token=verification_token,
        )
        await user_repo.create(user)

        # ── Email placeholder ─────────────────────────────────────────────────
        logger.info(
            f"[EMAIL] Verification → {user.email} | token: {verification_token}"
        )
        return user

    # ── Login ─────────────────────────────────────────────────────────────────

    async def login(self, email: str, password: str) -> dict:
        user = await user_repo.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            raise UnauthorizedError("Invalid email or password")
        if not user.is_active:
            raise ForbiddenError("Account is disabled")

        user_id = str(user.id)
        access = create_access_token(user_id)
        refresh = create_refresh_token(user_id)

        await token_repo.create(
            user_id=user_id,
            token=refresh,
            expires_at=refresh_token_expires_at(),
        )
        return {"access_token": access, "refresh_token": refresh, "token_type": "bearer"}

    # ── Token refresh ─────────────────────────────────────────────────────────

    async def refresh(self, refresh_token: str) -> dict:
        payload = decode_token(refresh_token)
        if not payload or payload.type != "refresh":
            raise UnauthorizedError("Invalid or expired refresh token")

        stored: RefreshToken | None = await token_repo.get_by_token(refresh_token)
        if not stored or stored.is_revoked:
            raise UnauthorizedError("Refresh token revoked or not found")

        user = await user_repo.get_by_id(payload.sub)
        if not user or not user.is_active:
            raise ForbiddenError("Account not accessible")

        # Rotate: revoke old, issue new pair
        await token_repo.revoke(refresh_token)
        user_id = str(user.id)
        new_access = create_access_token(user_id)
        new_refresh = create_refresh_token(user_id)
        await token_repo.create(
            user_id=user_id,
            token=new_refresh,
            expires_at=refresh_token_expires_at(),
        )
        return {"access_token": new_access, "refresh_token": new_refresh, "token_type": "bearer"}

    # ── Logout ────────────────────────────────────────────────────────────────

    async def logout(self, refresh_token: str) -> None:
        await token_repo.revoke(refresh_token)

    # ── Email verification ────────────────────────────────────────────────────

    async def verify_email(self, token: str) -> User:
        payload = decode_token(token)
        if not payload or payload.type != "verify":
            raise UnauthorizedError("Invalid or expired verification token")

        user = await user_repo.get_by_verification_token(token)
        if not user:
            raise UnauthorizedError("Token not found or already used")
        if user.is_verified:
            raise ConflictError("Email already verified")

        user.is_verified = True
        user.verification_token = None
        user.updated_at = datetime.utcnow()
        await user_repo.save(user)
        return user

    async def resend_verification(self, email: str) -> None:
        user = await user_repo.get_by_email(email)
        if not user or user.is_verified:
            return  # silent — no enumeration

        token = create_verification_token(user.email)
        user.verification_token = token
        user.updated_at = datetime.utcnow()
        await user_repo.save(user)
        logger.info(f"[EMAIL] Resend verification → {user.email} | token: {token}")

    # ── Password reset ────────────────────────────────────────────────────────

    async def forgot_password(self, email: str) -> None:
        user = await user_repo.get_by_email(email)
        if not user:
            return  # silent — no enumeration

        token = create_reset_token(str(user.id))
        user.reset_token = token
        user.reset_token_expires = datetime.utcnow()
        user.updated_at = datetime.utcnow()
        await user_repo.save(user)
        logger.info(f"[EMAIL] Password reset → {user.email} | token: {token}")

    async def reset_password(self, token: str, new_password: str) -> User:
        payload = decode_token(token)
        if not payload or payload.type != "reset":
            raise UnauthorizedError("Invalid or expired reset token")

        user = await user_repo.get_by_id(payload.sub)
        if not user or user.reset_token != token:
            raise UnauthorizedError("Reset token already used or invalid")

        user.hashed_password = hash_password(new_password)
        user.reset_token = None
        user.reset_token_expires = None
        user.updated_at = datetime.utcnow()
        await user_repo.save(user)
        return user

    async def change_password(
        self, user: User, current_password: str, new_password: str
    ) -> User:
        if not verify_password(current_password, user.hashed_password):
            raise UnprocessableError("Current password is incorrect")
        if current_password == new_password:
            raise UnprocessableError("New password must differ from the current one")

        user.hashed_password = hash_password(new_password)
        user.updated_at = datetime.utcnow()
        await user_repo.save(user)
        return user


auth_service = AuthService()
