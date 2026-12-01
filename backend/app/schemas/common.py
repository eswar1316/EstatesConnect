"""Common API schemas shared across endpoints."""

import math
from typing import Generic, Literal, TypeVar

from pydantic import BaseModel, Field

ItemT = TypeVar("ItemT")


class HealthResponse(BaseModel):
    """Health check payload."""

    status: Literal["ok", "degraded"]
    service: str
    environment: str
    version: str
    database: Literal["connected", "unconfigured", "error"]


class ErrorDetail(BaseModel):
    """Standard error detail envelope."""

    code: str
    message: str
    request_id: str | None = None


class ErrorResponse(BaseModel):
    """Standard error wrapper."""

    error: ErrorDetail


class PaginationParams(BaseModel):
    """Reusable pagination query parameters."""

    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)

    @property
    def offset(self) -> int:
        return (self.page - 1) * self.page_size


class PaginatedResponse(BaseModel, Generic[ItemT]):
    """Standard paginated list response."""

    items: list[ItemT]
    total: int
    page: int
    page_size: int
    total_pages: int

    @classmethod
    def create(
        cls,
        *,
        items: list[ItemT],
        total: int,
        page: int,
        page_size: int,
    ) -> "PaginatedResponse[ItemT]":
        total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1
        return cls(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )
