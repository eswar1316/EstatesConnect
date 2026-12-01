"""Favourites, conversations, messages, visits, offers, transactions, reports, and notifications."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.api.deps import get_engagement_service
from app.schemas.common import PaginatedResponse
from app.schemas.engagement import (
    ConversationCreateRequest,
    ConversationResponse,
    FavouriteCreateRequest,
    FavouriteResponse,
    MessageCreateRequest,
    MessageResponse,
    NotificationCreateRequest,
    NotificationResponse,
    OfferCreateRequest,
    OfferResponse,
    OfferUpdateRequest,
    ReportCreateRequest,
    ReportResponse,
    ReportUpdateRequest,
    TransactionCreateRequest,
    TransactionResponse,
    TransactionUpdateRequest,
    VisitRequestCreate,
    VisitRequestResponse,
    VisitRequestUpdate,
)
from app.services.engagement_service import EngagementService

router = APIRouter(tags=["engagement"])


@router.post(
    "/favourites", response_model=FavouriteResponse, status_code=status.HTTP_201_CREATED
)
async def add_favourite(
    payload: FavouriteCreateRequest,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.add_favourite(payload)


@router.delete("/favourites", status_code=status.HTTP_204_NO_CONTENT)
async def remove_favourite(
    user_id: uuid.UUID,
    property_id: uuid.UUID,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
) -> None:
    await service.remove_favourite(user_id, property_id)


@router.get("/favourites", response_model=PaginatedResponse[FavouriteResponse])
async def list_favourites(
    user_id: uuid.UUID,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    items, total = await service.list_favourites(
        user_id, offset=(page - 1) * page_size, limit=page_size
    )
    return PaginatedResponse.create(
        items=[FavouriteResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post(
    "/conversations",
    response_model=ConversationResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_conversation(
    payload: ConversationCreateRequest,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.get_or_create_conversation(payload)


@router.get("/conversations", response_model=PaginatedResponse[ConversationResponse])
async def list_conversations(
    user_id: uuid.UUID,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    items, total = await service.list_conversations(
        user_id, offset=(page - 1) * page_size, limit=page_size
    )
    return PaginatedResponse.create(
        items=[ConversationResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post(
    "/conversations/{conversation_id}/messages",
    response_model=MessageResponse,
    status_code=status.HTTP_201_CREATED,
)
async def send_message(
    conversation_id: uuid.UUID,
    payload: MessageCreateRequest,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.send_message(conversation_id, payload)


@router.get(
    "/conversations/{conversation_id}/messages",
    response_model=PaginatedResponse[MessageResponse],
)
async def list_messages(
    conversation_id: uuid.UUID,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
):
    items, total = await service.list_messages(
        conversation_id, offset=(page - 1) * page_size, limit=page_size
    )
    return PaginatedResponse.create(
        items=[MessageResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post(
    "/visits", response_model=VisitRequestResponse, status_code=status.HTTP_201_CREATED
)
async def create_visit(
    payload: VisitRequestCreate,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.create_visit(payload)


@router.patch("/visits/{visit_id}", response_model=VisitRequestResponse)
async def update_visit(
    visit_id: uuid.UUID,
    payload: VisitRequestUpdate,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.update_visit(visit_id, payload)


@router.get("/visits", response_model=PaginatedResponse[VisitRequestResponse])
async def list_visits(
    service: Annotated[EngagementService, Depends(get_engagement_service)],
    property_id: uuid.UUID | None = None,
    user_id: uuid.UUID | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    items, total = await service.list_visits(
        property_id=property_id,
        user_id=user_id,
        offset=(page - 1) * page_size,
        limit=page_size,
    )
    return PaginatedResponse.create(
        items=[VisitRequestResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post("/offers", response_model=OfferResponse, status_code=status.HTTP_201_CREATED)
async def create_offer(
    payload: OfferCreateRequest,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.create_offer(payload)


@router.patch("/offers/{offer_id}", response_model=OfferResponse)
async def update_offer(
    offer_id: uuid.UUID,
    payload: OfferUpdateRequest,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.update_offer(offer_id, payload)


@router.get("/offers", response_model=PaginatedResponse[OfferResponse])
async def list_offers(
    service: Annotated[EngagementService, Depends(get_engagement_service)],
    property_id: uuid.UUID | None = None,
    user_id: uuid.UUID | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    items, total = await service.list_offers(
        property_id=property_id,
        user_id=user_id,
        offset=(page - 1) * page_size,
        limit=page_size,
    )
    return PaginatedResponse.create(
        items=[OfferResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post(
    "/transactions",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_transaction(
    payload: TransactionCreateRequest,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.create_transaction(payload)


@router.patch("/transactions/{transaction_id}", response_model=TransactionResponse)
async def update_transaction(
    transaction_id: uuid.UUID,
    payload: TransactionUpdateRequest,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.update_transaction(transaction_id, payload)


@router.get("/transactions", response_model=PaginatedResponse[TransactionResponse])
async def list_transactions(
    service: Annotated[EngagementService, Depends(get_engagement_service)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    items, total = await service.list_transactions(
        offset=(page - 1) * page_size, limit=page_size
    )
    return PaginatedResponse.create(
        items=[TransactionResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post(
    "/reports", response_model=ReportResponse, status_code=status.HTTP_201_CREATED
)
async def create_report(
    payload: ReportCreateRequest,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.create_report(payload)


@router.patch("/reports/{report_id}", response_model=ReportResponse)
async def update_report(
    report_id: uuid.UUID,
    payload: ReportUpdateRequest,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.update_report(report_id, payload)


@router.get("/reports", response_model=PaginatedResponse[ReportResponse])
async def list_reports(
    service: Annotated[EngagementService, Depends(get_engagement_service)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    items, total = await service.list_reports(
        offset=(page - 1) * page_size, limit=page_size
    )
    return PaginatedResponse.create(
        items=[ReportResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post(
    "/notifications",
    response_model=NotificationResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_notification(
    payload: NotificationCreateRequest,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.create_notification(payload)


@router.patch("/notifications/{notification_id}/read", response_model=NotificationResponse)
async def mark_notification_read(
    notification_id: uuid.UUID,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
):
    return await service.mark_notification_read(notification_id)


@router.get("/notifications", response_model=PaginatedResponse[NotificationResponse])
async def list_notifications(
    user_id: uuid.UUID,
    service: Annotated[EngagementService, Depends(get_engagement_service)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    items, total = await service.list_notifications(
        user_id, offset=(page - 1) * page_size, limit=page_size
    )
    return PaginatedResponse.create(
        items=[NotificationResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )
