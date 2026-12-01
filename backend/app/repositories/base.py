"""Generic base repository for SQLAlchemy 2.0 async persistence."""

import uuid
from typing import Any, Generic, TypeVar

from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.base import Base

ModelT = TypeVar("ModelT", bound=Base)


class BaseRepository(Generic[ModelT]):
    """Reusable CRUD and pagination helpers for UUID-keyed ORM models."""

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

    async def delete(self, entity: ModelT) -> None:
        """Delete an entity and commit the transaction."""
        await self._session.delete(entity)
        await self._session.commit()

    async def paginate_query(
        self,
        stmt: Select[tuple[ModelT]],
        *,
        offset: int,
        limit: int,
    ) -> tuple[list[ModelT], int]:
        """Execute a paginated SELECT statement and return (items, total_count)."""
        count_stmt = select(func.count()).select_from(stmt.subquery())
        total_result = await self._session.execute(count_stmt)
        total = int(total_result.scalar_one() or 0)

        paged_stmt = stmt.offset(offset).limit(limit)
        items_result = await self._session.execute(paged_stmt)
        items = list(items_result.scalars().all())
        return items, total

    async def list_all_paginated(
        self,
        *,
        offset: int,
        limit: int,
        order_by: Any | None = None,
    ) -> tuple[list[ModelT], int]:
        """List records for the repository model with pagination."""
        stmt = select(self._model)
        if order_by is not None:
            stmt = stmt.order_by(order_by)
        return await self.paginate_query(stmt, offset=offset, limit=limit)
