from fastapi import APIRouter
from app.api.v1.endpoints import auth, events, pricing, telegram

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(events.router, prefix="/events", tags=["events"])
api_router.include_router(pricing.router, prefix="", tags=["pricing"])
api_router.include_router(telegram.router, prefix="", tags=["telegram"])

