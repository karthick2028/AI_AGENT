from beanie import PydanticObjectId
from app.models.document import DocumentFile


async def insert_document(userId: str, **fields) -> DocumentFile:
    doc = DocumentFile(userId=PydanticObjectId(userId), **fields)
    await doc.insert()
    return doc


async def find_documents_by_user(userId: str, skip: int = 0, limit: int = 20) -> list[DocumentFile]:
    return (
        await DocumentFile.find(DocumentFile.userId == PydanticObjectId(userId))
        .sort(-DocumentFile.uploadedAt)
        .skip(skip)
        .limit(limit)
        .to_list()
    )


async def find_document_by_id(doc_id: str) -> DocumentFile | None:
    return await DocumentFile.get(PydanticObjectId(doc_id))


async def delete_document(doc: DocumentFile) -> None:
    await doc.delete()
