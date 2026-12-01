"""Property listing, media, document, amenity, and filter schemas."""

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import (
    ListingType,
    MediaType,
    PropertyStatus,
    PropertyType,
    VerificationStatus,
)


class PropertyCreateRequest(BaseModel):
    """Payload for creating a new property listing."""

    seller_id: uuid.UUID
    title: str = Field(min_length=3, max_length=255)
    description: str = Field(min_length=10, max_length=10000)
    property_type: PropertyType
    listing_type: ListingType = ListingType.SALE
    price: Decimal = Field(ge=0)
    currency: str = Field(default="USD", max_length=10)
    bedrooms: int = Field(default=0, ge=0)
    bathrooms: Decimal = Field(default=Decimal("0"), ge=0)
    area_sqft: int = Field(gt=0)
    address_line: str = Field(min_length=3, max_length=255)
    city: str = Field(min_length=2, max_length=120)
    state: str = Field(min_length=2, max_length=120)
    country: str = Field(min_length=2, max_length=120)
    postal_code: str | None = Field(default=None, max_length=32)
    latitude: Decimal | None = None
    longitude: Decimal | None = None
    has_3d_model: bool = False
    has_360_tour: bool = False


class PropertyUpdateRequest(BaseModel):
    """Partial update payload for a property listing."""

    title: str | None = Field(default=None, min_length=3, max_length=255)
    description: str | None = Field(default=None, min_length=10, max_length=10000)
    property_type: PropertyType | None = None
    listing_type: ListingType | None = None
    status: PropertyStatus | None = None
    price: Decimal | None = Field(default=None, ge=0)
    bedrooms: int | None = Field(default=None, ge=0)
    bathrooms: Decimal | None = Field(default=None, ge=0)
    area_sqft: int | None = Field(default=None, gt=0)
    address_line: str | None = Field(default=None, min_length=3, max_length=255)
    city: str | None = Field(default=None, min_length=2, max_length=120)
    state: str | None = Field(default=None, min_length=2, max_length=120)
    country: str | None = Field(default=None, min_length=2, max_length=120)
    postal_code: str | None = Field(default=None, max_length=32)
    latitude: Decimal | None = None
    longitude: Decimal | None = None
    has_3d_model: bool | None = None
    has_360_tour: bool | None = None


class PropertyMediaCreateRequest(BaseModel):
    """Payload for attaching Cloudinary media (photo, 360, 3D GLTF) to a property."""

    media_type: MediaType
    url: str = Field(min_length=5, max_length=1024)
    public_id: str | None = Field(default=None, max_length=255)
    caption: str | None = Field(default=None, max_length=255)
    sort_order: int = 0
    is_primary: bool = False


class PropertyMediaResponse(BaseModel):
    """Serialized property media asset."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    property_id: uuid.UUID
    media_type: MediaType
    url: str
    public_id: str | None
    caption: str | None
    sort_order: int
    is_primary: bool
    created_at: datetime


class PropertyDocumentCreateRequest(BaseModel):
    """Payload for attaching a private verification document reference."""

    document_type: str = Field(min_length=2, max_length=64)
    storage_path: str = Field(min_length=3, max_length=1024)
    notes: str | None = None


class PropertyDocumentResponse(BaseModel):
    """Serialized property document."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    property_id: uuid.UUID
    document_type: str
    storage_path: str
    verification_status: VerificationStatus
    verified_by_id: uuid.UUID | None
    verified_at: datetime | None
    notes: str | None
    created_at: datetime


class PropertyAmenityCreateRequest(BaseModel):
    """Payload for adding an amenity to a property."""

    name: str = Field(min_length=2, max_length=100)
    category: str | None = Field(default=None, max_length=64)


class PropertyAmenityResponse(BaseModel):
    """Serialized property amenity."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    property_id: uuid.UUID
    name: str
    category: str | None


class PropertyResponse(BaseModel):
    """Serialized property listing summary."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    seller_id: uuid.UUID
    title: str
    slug: str
    description: str
    property_type: PropertyType
    listing_type: ListingType
    status: PropertyStatus
    price: Decimal
    currency: str
    bedrooms: int
    bathrooms: Decimal
    area_sqft: int
    address_line: str
    city: str
    state: str
    country: str
    postal_code: str | None
    latitude: Decimal | None
    longitude: Decimal | None
    is_verified: bool
    has_3d_model: bool
    has_360_tour: bool
    created_at: datetime
    updated_at: datetime


class PropertyFilterParams(BaseModel):
    """Filtering and sorting parameters for property search."""

    search: str | None = None
    city: str | None = None
    property_type: PropertyType | None = None
    listing_type: ListingType | None = None
    status: PropertyStatus | None = None
    min_price: Decimal | None = Field(default=None, ge=0)
    max_price: Decimal | None = Field(default=None, ge=0)
    min_bedrooms: int | None = Field(default=None, ge=0)
    is_verified: bool | None = None
    has_3d_model: bool | None = None
    has_360_tour: bool | None = None
    sort_by: Literal["created_at", "price", "area_sqft"] = "created_at"
    sort_order: Literal["asc", "desc"] = "desc"
