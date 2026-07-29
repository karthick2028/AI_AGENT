from fastapi import APIRouter, Depends, UploadFile, File
from app.schemas.common import ResponseModel
from app.services.upload_service import upload_service
from app.auth.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/uploads", tags=["Uploads"])


@router.post("", response_model=ResponseModel[dict])
async def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """Upload a file. Returns the saved file path."""
    path = await upload_service.save(file, sub_dir=str(current_user.id))
    return ResponseModel(message="File uploaded", data={"path": path, "filename": file.filename})
