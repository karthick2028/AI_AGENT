import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, Query, UploadFile, File, status

from app.auth.dependencies import get_current_user
from app.core.exceptions import BadRequestException, NotFoundException, ForbiddenException
from app.models.user import User
from app.repositories import document_repository as repo
from app.schemas.document import DocumentResponse
from app.agents.document_agent import analyze_document

router = APIRouter(prefix="/documents", tags=["Documents"])

# ── constants ─────────────────────────────────────────────────────────────────

_UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

_ALLOWED: dict[str, str] = {
    ".pdf":  "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".txt":  "text/plain",
}
_MAX_BYTES = 10 * 1024 * 1024   # 10 MB


# ── helpers ───────────────────────────────────────────────────────────────────

def _validate_file(file: UploadFile) -> tuple[str, str]:
    """Return (extension, mime_type) or raise BadRequestException."""
    original = file.filename or ""
    ext = Path(original).suffix.lower()

    if ext not in _ALLOWED:
        raise BadRequestException(
            f"Unsupported file type '{ext}'. Allowed: {', '.join(_ALLOWED)}"
        )
    return ext, _ALLOWED[ext]


def _to_response(doc) -> DocumentResponse:
    return DocumentResponse(
        id=str(doc.id),
        userId=str(doc.userId),
        filename=doc.originalName,
        storedName=doc.storedName,
        fileType=doc.fileType.lstrip("."),
        mimeType=doc.mimeType,
        size=doc.fileSize,
        filePath=doc.filePath,
        summary=doc.summary,
        keywords=doc.keywords,
        uploadedAt=doc.uploadedAt,
    )


# ── endpoints ─────────────────────────────────────────────────────────────────

@router.post("", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """
    Upload a PDF, DOCX, or TXT file (max 10 MB).
    Automatically runs the DocumentAnalyzerAgent and saves
    summary + keywords to MongoDB alongside file metadata.
    """
    ext, mime = _validate_file(file)

    contents = await file.read()
    if len(contents) == 0:
        raise BadRequestException("Uploaded file is empty.")
    if len(contents) > _MAX_BYTES:
        raise BadRequestException(
            f"File exceeds the 10 MB limit ({len(contents) // (1024*1024)} MB received)."
        )

    stored_name = f"{uuid.uuid4().hex}_{Path(file.filename).name}"
    dest = _UPLOAD_DIR / stored_name
    dest.write_bytes(contents)

    # ── run agent immediately after the file lands on disk ────────────────────
    try:
        analysis = await analyze_document(str(dest))
    except Exception as e:
        dest.unlink(missing_ok=True)
        raise BadRequestException(f"Document analysis failed: {e}")

    doc = await repo.insert_document(
        userId=str(current_user.id),
        originalName=file.filename,
        storedName=stored_name,
        fileType=ext,
        mimeType=mime,
        fileSize=len(contents),
        filePath=f"uploads/{stored_name}",
        summary=analysis["summary"],
        keywords=analysis["keywords"],
    )

    return _to_response(doc)


@router.get("", response_model=list[DocumentResponse])
async def list_documents(
    skip:  int = Query(default=0,  ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
):
    """List all documents uploaded by the authenticated user, newest first."""
    docs = await repo.find_documents_by_user(str(current_user.id), skip=skip, limit=limit)
    return [_to_response(d) for d in docs]


@router.get("/{doc_id}", response_model=DocumentResponse)
async def get_document(
    doc_id: str,
    current_user: User = Depends(get_current_user),
):
    """Retrieve metadata for a single document."""
    doc = await repo.find_document_by_id(doc_id)
    if not doc:
        raise NotFoundException("Document")
    if str(doc.userId) != str(current_user.id):
        raise ForbiddenException()
    return _to_response(doc)


@router.delete("/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    doc_id: str,
    current_user: User = Depends(get_current_user),
):
    """Delete a document record and its file from disk."""
    doc = await repo.find_document_by_id(doc_id)
    if not doc:
        raise NotFoundException("Document")
    if str(doc.userId) != str(current_user.id):
        raise ForbiddenException()

    file_on_disk = _UPLOAD_DIR / doc.storedName
    if file_on_disk.exists():
        file_on_disk.unlink()

    await repo.delete_document(doc)


@router.post("/{doc_id}/analyze")
async def analyze_document_endpoint(
    doc_id: str,
    current_user: User = Depends(get_current_user),
):
    """Run the DocumentAnalyzerAgent on an uploaded file and return analysis JSON."""
    doc = await repo.find_document_by_id(doc_id)
    if not doc:
        raise NotFoundException("Document")
    if str(doc.userId) != str(current_user.id):
        raise ForbiddenException()

    abs_path = str(_UPLOAD_DIR / doc.storedName)
    result   = await analyze_document(abs_path)

    # Persist the generated summary back onto the document record
    await doc.set({"summary": result["summary"]})

    return result
