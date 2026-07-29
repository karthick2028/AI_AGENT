from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
from app.config.settings import settings
from app.core.logging import logger

_client: AsyncIOMotorClient | None = None


async def connect_db() -> None:
    global _client
    from app.models.user import User
    from app.models.agent import Agent
    from app.models.task import Task

    _client = AsyncIOMotorClient(settings.MONGODB_URL)
    await init_beanie(
        database=_client[settings.MONGODB_DB_NAME],
        document_models=[User, Agent, Task],
    )
    logger.info("Connected to MongoDB Atlas — database: %s", settings.MONGODB_DB_NAME)


async def disconnect_db() -> None:
    if _client:
        _client.close()
        logger.info("Disconnected from MongoDB Atlas")
