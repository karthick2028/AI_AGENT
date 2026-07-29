from datetime import datetime, timezone
from beanie import Document, Indexed
from beanie import PydanticObjectId
from pydantic import Field


class DocumentFile(Document):
    userId:       Indexed(PydanticObjectId)
    originalName: str          # filename as sent by the client
    storedName:   str          # uuid-prefixed name written to disk
    fileType:     str          # pdf | docx | txt
    mimeType:     str          # full MIME string
    fileSize:     int          # bytes
    filePath:     str          # relative path stored: uploads/<storedName>
    summary:      str | None = None
    keywords:     list[str] = Field(default_factory=list)
    uploadedAt:   datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "documents"
