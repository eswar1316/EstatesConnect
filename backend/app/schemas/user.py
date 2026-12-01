"""User profile and onboarding schemas."""

import uuid
from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field

from app.models.user import UserRole


class PublicRegistrationRole(StrEnum):
    """Roles permitted via public onboarding (admin is intentionally excluded)."""

    BUYER = "buyer"
    SELLER = "seller"


class OnboardingRequest(BaseModel):
    """Payload for linking a Clerk-authenticated user to an initial buyer/seller role."""

    role: PublicRegistrationRole = PublicRegistrationRole.BUYER
    full_name: str | None = Field(default=None, max_length=200)


class UserProfileResponse(BaseModel):
    """Serialized application user profile."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    clerk_user_id: str
    email: str
    full_name: str | None
    role: UserRole
    is_verified: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime
