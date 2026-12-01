"""Generic base repository for SQLAlchemy 2.0 async persistence."""

import uuid
from typing import Generic, TypeVar

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.base import Base

ModelT = TypeVar("ModelT", bound=Base)


class BaseRepository(Generic[ModelT]):
    """Reusable CRUD helpers for UUID-keyed ORM models."""

    def __init__(self, session: AsyncSession, model: type[ModelT]) -> None:
        self._session = session
        self._model = model

    async def get_by_id(self, entity_id: uuid.UUID) -> ModelT | None:
        """Fetch an entity by its UUID primary key."""
        stmt = select(self._model).where(self._model.id == entity_id)  # type: ignore[attr-defined]
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def save(self, entity: ModelT) -> ModelT:
        """Persist an entity and refresh database-generated fields."""
        self._session.add(entity)
        await self._session.commit()
        await self._session.refresh(entity)
        return entity
