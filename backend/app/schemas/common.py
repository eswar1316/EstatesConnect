"""Common API schemas shared across endpoints."""

from typing import Literal

from pydantic import BaseModel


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
