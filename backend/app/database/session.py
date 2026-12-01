"""Async SQLAlchemy 2.0 engine and session lifecycle helpers."""

from collections.abc import AsyncGenerator

from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings
from app.core.exceptions import AppError

_engine: AsyncEngine | None = None
_session_factory: async_sessionmaker[AsyncSession] | None = None


def init_engine() -> AsyncEngine | None:
    """Create the async SQLAlchemy engine when DATABASE_URL is configured."""
    global _engine, _session_factory
    settings = get_settings()
    db_url = settings.async_database_url
    if not db_url:
        return None

    if _engine is None:
        engine_kwargs: dict[str, object] = {
            "pool_pre_ping": True,
            "echo": settings.debug,
        }
        if not db_url.startswith("sqlite"):
            engine_kwargs["pool_size"] = settings.database_pool_size
            engine_kwargs["max_overflow"] = settings.database_max_overflow

        _engine = create_async_engine(db_url, **engine_kwargs)
        _session_factory = async_sessionmaker(
            bind=_engine,
            class_=AsyncSession,
            expire_on_commit=False,
        )
    return _engine


async def close_engine() -> None:
    """Dispose the async SQLAlchemy engine on application shutdown."""
    global _engine, _session_factory
    if _engine is not None:
        await _engine.dispose()
        _engine = None
        _session_factory = None


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Yield an async database session for request-scoped dependencies."""
    if _session_factory is None:
        init_engine()
    if _session_factory is None:
        raise AppError(
            "Database is not configured. Set DATABASE_URL in environment.",
            code="database_unconfigured",
            status_code=503,
        )

    async with _session_factory() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise


async def check_database_status() -> str:
    """Return database connectivity status for health probes."""
    if _session_factory is None:
        init_engine()
    if _session_factory is None:
        return "unconfigured"

    try:
        async with _session_factory() as session:
            await session.execute(text("SELECT 1"))
        return "connected"
    except Exception:
        return "error"
