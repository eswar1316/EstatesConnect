"""API v1 router aggregation."""

from fastapi import APIRouter

from app.api.v1.endpoints import auth, engagement, health, properties, users, ws

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(properties.router)
api_router.include_router(engagement.router)
api_router.include_router(ws.router)
