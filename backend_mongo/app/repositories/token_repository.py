from typing import Optional
from datetime import datetime
from app.models.token import RefreshToken


class TokenRepository:

    @staticmethod
    async def create(user_id: str, token: str, expires_at: datetime) -> RefreshToken:
        rt = RefreshToken(user_id=user_id, token=token, expires_at=expires_at)
        await rt.insert()
        return rt

    @staticmethod
    async def get_by_token(token: str) -> Optional[RefreshToken]:
        return await RefreshToken.find_one(RefreshToken.token == token)

    @staticmethod
    async def revoke(token: str) -> None:
        rt = await RefreshToken.find_one(RefreshToken.token == token)
        if rt:
            rt.is_revoked = True
            await rt.save()

    @staticmethod
    async def revoke_all_for_user(user_id: str) -> None:
        await RefreshToken.find(
            RefreshToken.user_id == user_id,
            RefreshToken.is_revoked == False,  # noqa: E712
        ).update({"$set": {"is_revoked": True}})


token_repo = TokenRepository()
