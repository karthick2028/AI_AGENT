from fastapi import APIRouter, Depends, status
from app.schemas.auth import (
    LoginRequest, TokenResponse, RefreshRequest,
    ForgotPasswordRequest, ResetPasswordRequest, VerifyEmailRequest,
)
from app.schemas.user import UserCreate, UserUpdate, UserRoleUpdate, ChangePasswordRequest, UserResponse
from app.schemas.common import ResponseModel
from app.services.auth_service import auth_service
from app.auth.dependencies import get_current_user, get_current_admin
from app.models.user import User
from app.utils.serializers import user_to_response

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ── Public ────────────────────────────────────────────────────────────────────

@router.post("/register", response_model=ResponseModel[UserResponse], status_code=status.HTTP_201_CREATED)
async def register(data: UserCreate):
    """Register a new user. A verification email (logged) is sent automatically."""
    user = await auth_service.register(data)
    return ResponseModel(
        message="Registration successful. Check your email to verify your account.",
        data=user_to_response(user),
    )


@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest):
    """Login with email + password. Returns JWT access and refresh tokens."""
    return await auth_service.login(data.email, data.password)


@router.post("/refresh", response_model=TokenResponse)
async def refresh(body: RefreshRequest):
    """Rotate refresh token and issue a new token pair."""
    return await auth_service.refresh(body.refresh_token)


@router.post("/logout", response_model=ResponseModel)
async def logout(body: RefreshRequest):
    """Revoke the provided refresh token."""
    await auth_service.logout(body.refresh_token)
    return ResponseModel(message="Logged out successfully")


@router.post("/verify-email", response_model=ResponseModel[UserResponse])
async def verify_email(body: VerifyEmailRequest):
    """Verify email address using the token from the verification email."""
    user = await auth_service.verify_email(body.token)
    return ResponseModel(message="Email verified successfully", data=user_to_response(user))


@router.post("/resend-verification", response_model=ResponseModel)
async def resend_verification(body: ForgotPasswordRequest):
    """Re-send the verification email. Always 200 to prevent enumeration."""
    await auth_service.resend_verification(body.email)
    return ResponseModel(message="If that email exists and is unverified, a new link has been sent.")


@router.post("/forgot-password", response_model=ResponseModel)
async def forgot_password(body: ForgotPasswordRequest):
    """Request a password-reset link. Always 200 to prevent enumeration."""
    await auth_service.forgot_password(body.email)
    return ResponseModel(message="If that email is registered, a reset link has been sent.")


@router.post("/reset-password", response_model=ResponseModel)
async def reset_password(body: ResetPasswordRequest):
    """Reset password using the token from the reset email."""
    await auth_service.reset_password(body.token, body.new_password)
    return ResponseModel(message="Password reset successfully. You can now log in.")


# ── Protected ─────────────────────────────────────────────────────────────────

@router.get("/me", response_model=ResponseModel[UserResponse])
async def get_me(current_user: User = Depends(get_current_user)):
    """Return the authenticated user's profile."""
    return ResponseModel(data=user_to_response(current_user))


@router.patch("/me", response_model=ResponseModel[UserResponse])
async def update_me(data: UserUpdate, current_user: User = Depends(get_current_user)):
    """Update the authenticated user's own profile."""
    from app.services.user_service import user_service
    user = await user_service.update_profile(current_user, data)
    return ResponseModel(message="Profile updated", data=user_to_response(user))


@router.post("/me/change-password", response_model=ResponseModel)
async def change_password(
    body: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
):
    """Change password — requires the current password."""
    await auth_service.change_password(current_user, body.current_password, body.new_password)
    return ResponseModel(message="Password changed successfully")


# ── Admin ─────────────────────────────────────────────────────────────────────

@router.patch("/admin/users/{user_id}/role", response_model=ResponseModel[UserResponse])
async def admin_update_role(
    user_id: str,
    body: UserRoleUpdate,
    _: User = Depends(get_current_admin),
):
    """[Admin] Change a user's role."""
    from app.services.user_service import user_service
    user = await user_service.update_role(user_id, body)
    return ResponseModel(message=f"Role updated to '{body.role}'", data=user_to_response(user))


@router.patch("/admin/users/{user_id}/deactivate", response_model=ResponseModel[UserResponse])
async def admin_deactivate(user_id: str, _: User = Depends(get_current_admin)):
    """[Admin] Deactivate a user account."""
    from app.services.user_service import user_service
    user = await user_service.set_active(user_id, active=False)
    return ResponseModel(message="User deactivated", data=user_to_response(user))


@router.patch("/admin/users/{user_id}/activate", response_model=ResponseModel[UserResponse])
async def admin_activate(user_id: str, _: User = Depends(get_current_admin)):
    """[Admin] Re-activate a user account."""
    from app.services.user_service import user_service
    user = await user_service.set_active(user_id, active=True)
    return ResponseModel(message="User activated", data=user_to_response(user))
