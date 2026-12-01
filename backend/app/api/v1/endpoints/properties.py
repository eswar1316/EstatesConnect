"""Property listings, media, documents, and amenities endpoints with pagination & filtering."""

import uuid
from decimal import Decimal
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Query, status

from app.api.deps import get_property_service
from app.models.enums import ListingType, PropertyStatus, PropertyType
from app.schemas.common import PaginatedResponse
from app.schemas.property import (
    PropertyAmenityCreateRequest,
    PropertyAmenityResponse,
    PropertyCreateRequest,
    PropertyDocumentCreateRequest,
    PropertyDocumentResponse,
    PropertyFilterParams,
    PropertyMediaCreateRequest,
    PropertyMediaResponse,
    PropertyResponse,
    PropertyUpdateRequest,
)
from app.services.property_service import PropertyService

router = APIRouter(prefix="/properties", tags=["properties"])


@router.post("", response_model=PropertyResponse, status_code=status.HTTP_201_CREATED)
async def create_property(
    payload: PropertyCreateRequest,
    service: Annotated[PropertyService, Depends(get_property_service)],
):
    return await service.create_property(payload)


@router.get("", response_model=PaginatedResponse[PropertyResponse])
async def list_properties(
    service: Annotated[PropertyService, Depends(get_property_service)],
    search: str | None = None,
    city: str | None = None,
    property_type: PropertyType | None = None,
    listing_type: ListingType | None = None,
    status_filter: Annotated[PropertyStatus | None, Query(alias="status")] = None,
    min_price: Annotated[Decimal | None, Query(ge=0)] = None,
    max_price: Annotated[Decimal | None, Query(ge=0)] = None,
    min_bedrooms: Annotated[int | None, Query(ge=0)] = None,
    is_verified: bool | None = None,
    has_3d_model: bool | None = None,
    has_360_tour: bool | None = None,
    sort_by: Literal["created_at", "price", "area_sqft"] = "created_at",
    sort_order: Literal["asc", "desc"] = "desc",
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    filters = PropertyFilterParams(
        search=search,
        city=city,
        property_type=property_type,
        listing_type=listing_type,
        status=status_filter,
        min_price=min_price,
        max_price=max_price,
        min_bedrooms=min_bedrooms,
        is_verified=is_verified,
        has_3d_model=has_3d_model,
        has_360_tour=has_360_tour,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    offset = (page - 1) * page_size
    items, total = await service.list_properties(filters, offset=offset, limit=page_size)
    return PaginatedResponse.create(
        items=[PropertyResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{property_id}", response_model=PropertyResponse)
async def get_property(
    property_id: uuid.UUID,
    service: Annotated[PropertyService, Depends(get_property_service)],
):
    return await service.get_property(property_id)


@router.patch("/{property_id}", response_model=PropertyResponse)
async def update_property(
    property_id: uuid.UUID,
    payload: PropertyUpdateRequest,
    service: Annotated[PropertyService, Depends(get_property_service)],
):
    return await service.update_property(property_id, payload)


@router.delete("/{property_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_property(
    property_id: uuid.UUID,
    service: Annotated[PropertyService, Depends(get_property_service)],
) -> None:
    await service.delete_property(property_id)


@router.post(
    "/{property_id}/media",
    response_model=PropertyMediaResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_property_media(
    property_id: uuid.UUID,
    payload: PropertyMediaCreateRequest,
    service: Annotated[PropertyService, Depends(get_property_service)],
):
    return await service.add_media(property_id, payload)


@router.get("/{property_id}/media", response_model=list[PropertyMediaResponse])
async def list_property_media(
    property_id: uuid.UUID,
    service: Annotated[PropertyService, Depends(get_property_service)],
):
    return await service.list_media(property_id)


@router.post(
    "/{property_id}/documents",
    response_model=PropertyDocumentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_property_document(
    property_id: uuid.UUID,
    payload: PropertyDocumentCreateRequest,
    service: Annotated[PropertyService, Depends(get_property_service)],
):
    return await service.add_document(property_id, payload)


@router.get("/{property_id}/documents", response_model=list[PropertyDocumentResponse])
async def list_property_documents(
    property_id: uuid.UUID,
    service: Annotated[PropertyService, Depends(get_property_service)],
):
    return await service.list_documents(property_id)


@router.post(
    "/{property_id}/amenities",
    response_model=PropertyAmenityResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_property_amenity(
    property_id: uuid.UUID,
    payload: PropertyAmenityCreateRequest,
    service: Annotated[PropertyService, Depends(get_property_service)],
):
    return await service.add_amenity(property_id, payload)


@router.get("/{property_id}/amenities", response_model=list[PropertyAmenityResponse])
async def list_property_amenities(
    property_id: uuid.UUID,
    service: Annotated[PropertyService, Depends(get_property_service)],
):
    return await service.list_amenities(property_id)
