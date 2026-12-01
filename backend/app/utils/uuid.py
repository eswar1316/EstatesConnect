"""UUID parsing and validation helpers."""

import uuid

from app.core.exceptions import AppError


def parse_uuid(raw_value: str, *, field_name: str = "id") -> uuid.UUID:
    """Parse a UUID string or raise a structured 400 AppError."""
    try:
        return uuid.UUID(raw_value)
    except ValueError as exc:
        raise AppError(
            f"Invalid UUID for {field_name}.",
            code="invalid_uuid",
            status_code=400,
        ) from exc
