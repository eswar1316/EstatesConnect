"""User, extended profile, and seller KYC Pydantic schemas."""

import uuid
from datetime import datetime
from enum import StrEnum
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.enums import AccountStatus, UserRole, VerificationStatus


class PublicRegistrationRole(StrEnum):
    """Roles permitted via public onboarding (admin is intentionally excluded)."""

    BUYER = "buyer"
    SELLER = "seller"


class OnboardingRequest(BaseModel):
    """Payload for linking a Clerk-authenticated user to an initial buyer/seller role."""

    role: PublicRegistrationRole = PublicRegistrationRole.BUYER
    full_name: str | None = Field(default=None, max_length=200)


class UserCreateRequest(BaseModel):
    """Internal/service payload for creating a user synchronized from Clerk."""

    clerk_user_id: str = Field(min_length=1, max_length=128)
    email: EmailStr
    full_name: str | None = Field(default=None, max_length=200)
    role: PublicRegistrationRole = PublicRegistrationRole.BUYER
    email_verified: bool = False


class UserUpdateRequest(BaseModel):
    """Payload for updating basic user attributes."""

    full_name: str | None = Field(default=None, max_length=200)
    account_status: AccountStatus | None = None
    email_verified: bool | None = None


class UserProfileResponse(BaseModel):
    """Serialized application user profile."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    clerk_user_id: str
    email: str
    full_name: str | None
    role: UserRole
    account_status: AccountStatus
    email_verified: bool
    is_verified: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime


class UserProfileUpsertRequest(BaseModel):
    """Payload for creating or updating extended user_profiles fields."""

    phone_number: str | None = Field(default=None, max_length=32)
    avatar_url: str | None = Field(default=None, max_length=1024)
    bio: str | None = Field(default=None, max_length=2000)
    city: str | None = Field(default=None, max_length=120)
    state: str | None = Field(default=None, max_length=120)
    country: str | None = Field(default=None, max_length=120)
    preferred_currency: str = Field(default="USD", max_length=10)
    notification_preferences: dict[str, Any] | None = None


class UserProfileDetailResponse(BaseModel):
    """Serialized extended user profile."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    phone_number: str | None
    avatar_url: str | None
    bio: str | None
    city: str | None
    state: str | None
    country: str | None
    preferred_currency: str
    notification_preferences: dict[str, Any] | None
    created_at: datetime
    updated_at: datetime


class SellerKYCSubmitRequest(BaseModel):
    """Payload for submitting seller KYC verification metadata."""

    user_id: uuid.UUID
    document_type: str = Field(min_length=2, max_length=64)
    document_number_last4: str | None = Field(default=None, max_length=16)
    storage_path: str = Field(min_length=3, max_length=1024)


class SellerKYCResponse(BaseModel):
    """Serialized seller KYC submission."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    document_type: str
    document_number_last4: str | None
    storage_path: str
    status: VerificationStatus
    reviewed_by_id: uuid.UUID | None
    reviewed_at: datetime | None
    rejection_reason: str | None
    created_at: datetime
    updated_at: datetime
