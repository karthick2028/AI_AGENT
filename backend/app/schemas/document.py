from datetime import datetime
from pydantic import BaseModel


class DocumentResponse(BaseModel):
    id:          str
    userId:      str
    filename:    str
    storedName:  str
    fileType:    str
    mimeType:    str
    size:        int
    filePath:    str
    summary:     str | None
    keywords:    list[str]
    uploadedAt:  datetime
    analyzedAt:  datetime | None = None
    confidence:  float | None = None

    model_config = {"from_attributes": True}
