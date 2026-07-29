from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.config import settings
from app.core.logging import logger


class MongoDB:
    client: AsyncIOMotorClient | None = None


db = MongoDB()


async def connect_db() -> None:
    """Open Motor connection and initialise Beanie with all document models."""
    # Import here to avoid circular imports at module load time
    from app.models.user import User
    from app.models.agent import Agent
    from app.models.task import Task
    from app.models.token import RefreshToken

    logger.info("Connecting to MongoDB Atlas…")
    db.client = AsyncIOMotorClient(
        settings.MONGODB_URL,
        serverSelectionTimeoutMS=5_000,
        connectTimeoutMS=10_000,
        socketTimeoutMS=10_000,
    )

    await init_beanie(
        database=db.client[settings.MONGODB_DB_NAME],
        document_models=[User, Agent, Task, RefreshToken],
    )
    logger.info(f"Connected to database: {settings.MONGODB_DB_NAME}")


async def close_db() -> None:
    if db.client:
        db.client.close()
        logger.info("MongoDB connection closed")
