from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.token import Token, RefreshRequest, ForgotPasswordRequest, ResetPasswordRequest, VerifyEmailRequest
from app.schemas.user import UserCreate, UserResponse, UserUpdate, UserRoleUpdate, ChangePasswordRequest
from app.schemas.common import ResponseModel
from app.auth.dependencies import get_current_user, get_current_admin
from app.models.user import User
from app.services.auth_service import (
    register_user, login_user, refresh_tokens,
    verify_email, resend_verification,
    forgot_password, reset_password, change_password,
    update_user_role, deactivate_user, activate_user,
)
from app.services.user_service import update_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ── Registration & Login ──────────────────────────────────────────────────────

@router.post("/register", response_model=ResponseModel[UserResponse], status_code=status.HTTP_201_CREATED)
async def register(
    data: UserCreate,
    db: AsyncSession = Depends(get_db),
):
    """
    Register a new user account.
    A verification email (placeholder log) is sent automatically.
    """
    user = await register_user(db, data)
    return ResponseModel(
        message="Registration successful. Check your email to verify your account.",
        data=UserResponse.model_validate(user),
    )


@router.post("/login", response_model=Token)
async def login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
):
    """
    Login with email (username field) + password.
    Returns access and refresh JWT tokens.
    """
    tokens = await login_user(db, form.username, form.password)
    return Token(**tokens)


@router.post("/refresh", response_model=Token)
async def token_refresh(
    body: RefreshRequest,
    db: AsyncSession = Depends(get_db),
):
    """Exchange a valid refresh token for a new token pair."""
    tokens = await refresh_tokens(db, body.refresh_token)
    return Token(**tokens)


# ── Current user ──────────────────────────────────────────────────────────────

@router.get("/me", response_model=ResponseModel[UserResponse])
async def get_me(current_user: User = Depends(get_current_user)):
    """Return the authenticated user's profile."""
    return ResponseModel(data=UserResponse.model_validate(current_user))


@router.patch("/me", response_model=ResponseModel[UserResponse])
async def update_me(
    data: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update the authenticated user's own profile."""
    user = await update_user(db, current_user.id, data)
    return ResponseModel(message="Profile updated", data=UserResponse.model_validate(user))


@router.post("/me/change-password", response_model=ResponseModel)
async def change_my_password(
    body: ChangePasswordRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Change the authenticated user's password (requires current password)."""
    await change_password(db, current_user, body.current_password, body.new_password)
    return ResponseModel(message="Password changed successfully")


# ── Email verification ────────────────────────────────────────────────────────

@router.post("/verify-email", response_model=ResponseModel[UserResponse])
async def verify_email_endpoint(
    body: VerifyEmailRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Verify a user's email address using the token sent during registration.
    In production the token arrives via a link in the verification email.
    """
    user = await verify_email(db, body.token)
    return ResponseModel(message="Email verified successfully", data=UserResponse.model_validate(user))


@router.post("/resend-verification", response_model=ResponseModel)
async def resend_verification_email(
    body: ForgotPasswordRequest,   # reuses {email} shape
    db: AsyncSession = Depends(get_db),
):
    """Re-send the verification email. Always returns 200 to avoid email enumeration."""
    await resend_verification(db, body.email)
    return ResponseModel(message="If that email exists and is unverified, a new link has been sent.")


# ── Password reset ────────────────────────────────────────────────────────────

@router.post("/forgot-password", response_model=ResponseModel)
async def forgot_password_endpoint(
    body: ForgotPasswordRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Request a password-reset link.
    Always returns 200 to prevent email enumeration.
    """
    await forgot_password(db, body.email)
    return ResponseModel(message="If that email is registered, a reset link has been sent.")


@router.post("/reset-password", response_model=ResponseModel)
async def reset_password_endpoint(
    body: ResetPasswordRequest,
    db: AsyncSession = Depends(get_db),
):
    """Reset the password using the token from the reset email."""
    await reset_password(db, body.token, body.new_password)
    return ResponseModel(message="Password reset successfully. You can now log in.")


# ── Admin: user management ────────────────────────────────────────────────────

@router.patch("/admin/users/{user_id}/role", response_model=ResponseModel[UserResponse])
async def admin_update_role(
    user_id: str,
    body: UserRoleUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    """[Admin] Change a user's role."""
    user = await update_user_role(db, user_id, body.role)
    return ResponseModel(message=f"Role updated to '{body.role}'", data=UserResponse.model_validate(user))


@router.patch("/admin/users/{user_id}/deactivate", response_model=ResponseModel[UserResponse])
async def admin_deactivate(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    """[Admin] Deactivate a user account."""
    user = await deactivate_user(db, user_id)
    return ResponseModel(message="User deactivated", data=UserResponse.model_validate(user))


@router.patch("/admin/users/{user_id}/activate", response_model=ResponseModel[UserResponse])
async def admin_activate(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    """[Admin] Re-activate a user account."""
    user = await activate_user(db, user_id)
    return ResponseModel(message="User activated", data=UserResponse.model_validate(user))
