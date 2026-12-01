"""Users, extended profiles, and seller KYC CRUD endpoints."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.api.deps import get_user_service
from app.models.enums import UserRole
from app.schemas.common import PaginatedResponse
from app.schemas.user import (
    SellerKYCResponse,
    SellerKYCSubmitRequest,
    UserCreateRequest,
    UserProfileDetailResponse,
    UserProfileResponse,
    UserProfileUpsertRequest,
    UserUpdateRequest,
)
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["users"])


@router.post("", response_model=UserProfileResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    payload: UserCreateRequest,
    service: Annotated[UserService, Depends(get_user_service)],
):
    return await service.create_user(payload)


@router.get("", response_model=PaginatedResponse[UserProfileResponse])
async def list_users(
    service: Annotated[UserService, Depends(get_user_service)],
    role: UserRole | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    offset = (page - 1) * page_size
    items, total = await service.list_users(role=role, offset=offset, limit=page_size)
    return PaginatedResponse.create(
        items=[UserProfileResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{user_id}", response_model=UserProfileResponse)
async def get_user(
    user_id: uuid.UUID,
    service: Annotated[UserService, Depends(get_user_service)],
):
    return await service.get_user(user_id)


@router.patch("/{user_id}", response_model=UserProfileResponse)
async def update_user(
    user_id: uuid.UUID,
    payload: UserUpdateRequest,
    service: Annotated[UserService, Depends(get_user_service)],
):
    return await service.update_user(user_id, payload)


@router.put("/{user_id}/profile", response_model=UserProfileDetailResponse)
async def upsert_user_profile(
    user_id: uuid.UUID,
    payload: UserProfileUpsertRequest,
    service: Annotated[UserService, Depends(get_user_service)],
):
    return await service.upsert_extended_profile(user_id, payload)


@router.get("/{user_id}/profile", response_model=UserProfileDetailResponse)
async def get_user_profile(
    user_id: uuid.UUID,
    service: Annotated[UserService, Depends(get_user_service)],
):
    return await service.get_extended_profile(user_id)


@router.post(
    "/kyc", response_model=SellerKYCResponse, status_code=status.HTTP_201_CREATED
)
async def submit_seller_kyc(
    payload: SellerKYCSubmitRequest,
    service: Annotated[UserService, Depends(get_user_service)],
):
    return await service.submit_kyc(payload)


@router.get("/{user_id}/kyc", response_model=list[SellerKYCResponse])
async def list_seller_kyc(
    user_id: uuid.UUID,
    service: Annotated[UserService, Depends(get_user_service)],
):
    return await service.list_kyc(user_id)
