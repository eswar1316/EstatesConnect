"""Health and readiness probe endpoints."""

from fastapi import APIRouter

from app.core.config import get_settings
from app.database.session import check_database_status
from app.schemas.common import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    """Report service health and database readiness."""
    settings = get_settings()
    db_status = await check_database_status()
    overall_status = "degraded" if db_status == "error" else "ok"
    return HealthResponse(
        status=overall_status,
        service=settings.app_name,
        environment=settings.environment,
        version=settings.app_version,
        database=db_status,  # type: ignore[arg-type]
    )
