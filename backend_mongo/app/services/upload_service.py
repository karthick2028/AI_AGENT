import aiofiles
import os
import uuid
from fastapi import UploadFile
from app.config import settings
from app.core.exceptions import FileTooLargeError, BadRequestError

ALLOWED_TYPES = {
    "image/jpeg", "image/png", "image/gif", "image/webp",
    "application/pdf", "text/plain",
    "application/json",
}


class UploadService:

    async def save(self, file: UploadFile, sub_dir: str = "") -> str:
        """Save an uploaded file and return its relative path."""
        if file.content_type not in ALLOWED_TYPES:
            raise BadRequestError(f"File type '{file.content_type}' not allowed")

        content = await file.read()
        if len(content) > settings.max_upload_bytes:
            raise FileTooLargeError(settings.MAX_UPLOAD_SIZE_MB)

        ext = os.path.splitext(file.filename or "file")[1]
        filename = f"{uuid.uuid4().hex}{ext}"
        dest_dir = os.path.join(settings.UPLOAD_DIR, sub_dir)
        os.makedirs(dest_dir, exist_ok=True)
        dest_path = os.path.join(dest_dir, filename)

        async with aiofiles.open(dest_path, "wb") as f:
            await f.write(content)

        return dest_path


upload_service = UploadService()
