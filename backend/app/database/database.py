from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.models.user import User
from app.models.task import Task
from app.models.document import DocumentFile
from app.config.settings import settings
from app.core.logging import logger

_client: AsyncIOMotorClient | None = None


async def startup_db() -> None:
    """Initialize Motor client and Beanie ODM. Register document models here when ready."""
    global _client

    _client = AsyncIOMotorClient(settings.MONGODB_URL)

    # Verify the connection is reachable before proceeding
    await _client.admin.command("ping")
    logger.info("MongoDB Atlas ping successful")

    await init_beanie(
        database=_client[settings.MONGODB_DB_NAME],
        document_models=[User, Task, DocumentFile],
    )

    logger.info("Beanie ODM initialised — database: '%s'", settings.MONGODB_DB_NAME)


async def shutdown_db() -> None:
    """Close the Motor client on application shutdown."""
    global _client

    if _client is not None:
        _client.close()
        _client = None
        logger.info("MongoDB Atlas connection closed")


def get_client() -> AsyncIOMotorClient:
    """Return the active Motor client (use for raw collection access if needed)."""
    if _client is None:
        raise RuntimeError("Database is not initialised. Call startup_db() first.")
    return _client
