from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError

from app.config.settings import settings
from app.database.database import startup_db, shutdown_db
from app.middleware.cors import register_cors
from app.middleware.error_handler import (
    error_handler_middleware,
    http_exception_handler,
    validation_exception_handler,
    handle_500,
)
from app.routers.api_v1 import api_router
from app.core.logging import logger


@asynccontextmanager
async def lifespan(app: FastAPI):
    await startup_db()
    yield
    await shutdown_db()


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="Backend API for Autonomous AI Agents & Productivity platform",
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
        lifespan=lifespan,
    )

    # CORS
    register_cors(app)

    # Middleware
    app.middleware("http")(error_handler_middleware)
    app.add_exception_handler(HTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(Exception, handle_500)

    # Routes
    app.include_router(api_router)

    @app.get("/health", tags=["Health"])
    async def health():
        return {"status": "ok", "version": settings.APP_VERSION, "app": settings.APP_NAME}

    logger.info("Application '%s' v%s ready", settings.APP_NAME, settings.APP_VERSION)
    return app


app = create_app()
