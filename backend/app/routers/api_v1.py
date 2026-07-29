from fastapi import APIRouter
from app.api.auth import router as auth_router
from app.api.tasks import router as tasks_router
from app.api.schedule import router as schedule_router
from app.api.dashboard import router as dashboard_router
from app.api.documents import router as documents_router
from app.api.productivity import router as productivity_router
from app.api.recommendation import router as recommendation_router
from app.api.chat import router as chat_router

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth_router)
api_router.include_router(tasks_router)
api_router.include_router(schedule_router)
api_router.include_router(dashboard_router)
api_router.include_router(documents_router)
api_router.include_router(productivity_router)
api_router.include_router(recommendation_router)
api_router.include_router(chat_router)
