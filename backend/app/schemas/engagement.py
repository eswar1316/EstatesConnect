"""Schemas for favourites, messaging, visits, offers, transactions, reports, and notifications."""

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import (
    OfferStatus,
    ReportStatus,
    TransactionStatus,
    VisitStatus,
    VisitType,
)


class FavouriteCreateRequest(BaseModel):
    user_id: uuid.UUID
    property_id: uuid.UUID


class FavouriteResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    property_id: uuid.UUID
    created_at: datetime


class ConversationCreateRequest(BaseModel):
    property_id: uuid.UUID
    buyer_id: uuid.UUID
    seller_id: uuid.UUID


class ConversationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    property_id: uuid.UUID
    buyer_id: uuid.UUID
    seller_id: uuid.UUID
    last_message_at: datetime | None
    created_at: datetime


class MessageCreateRequest(BaseModel):
    sender_id: uuid.UUID
    body: str = Field(min_length=1, max_length=5000)


class MessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    conversation_id: uuid.UUID
    sender_id: uuid.UUID
    body: str
    is_read: bool
    read_at: datetime | None
    created_at: datetime


class VisitRequestCreate(BaseModel):
    property_id: uuid.UUID
    buyer_id: uuid.UUID
    seller_id: uuid.UUID
    visit_type: VisitType = VisitType.IN_PERSON
    scheduled_at: datetime
    notes: str | None = Field(default=None, max_length=1000)


class VisitRequestUpdate(BaseModel):
    status: VisitStatus
    notes: str | None = Field(default=None, max_length=1000)


class VisitRequestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    property_id: uuid.UUID
    buyer_id: uuid.UUID
    seller_id: uuid.UUID
    visit_type: VisitType
    scheduled_at: datetime
    status: VisitStatus
    notes: str | None
    created_at: datetime


class OfferCreateRequest(BaseModel):
    property_id: uuid.UUID
    buyer_id: uuid.UUID
    seller_id: uuid.UUID
    amount: Decimal = Field(gt=0)
    currency: str = Field(default="USD", max_length=10)
    message: str | None = Field(default=None, max_length=2000)
    expires_at: datetime | None = None


class OfferUpdateRequest(BaseModel):
    status: OfferStatus
    message: str | None = Field(default=None, max_length=2000)


class OfferResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    property_id: uuid.UUID
    buyer_id: uuid.UUID
    seller_id: uuid.UUID
    amount: Decimal
    currency: str
    status: OfferStatus
    message: str | None
    expires_at: datetime | None
    created_at: datetime


class TransactionCreateRequest(BaseModel):
    property_id: uuid.UUID
    offer_id: uuid.UUID | None = None
    buyer_id: uuid.UUID
    seller_id: uuid.UUID
    agreed_amount: Decimal = Field(gt=0)
    currency: str = Field(default="USD", max_length=10)


class TransactionUpdateRequest(BaseModel):
    status: TransactionStatus


class TransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    property_id: uuid.UUID
    offer_id: uuid.UUID | None
    buyer_id: uuid.UUID
    seller_id: uuid.UUID
    agreed_amount: Decimal
    currency: str
    status: TransactionStatus
    closed_at: datetime | None
    created_at: datetime


class ReportCreateRequest(BaseModel):
    reporter_id: uuid.UUID
    target_type: str = Field(min_length=2, max_length=64)
    target_id: uuid.UUID
    reason: str = Field(min_length=3, max_length=160)
    details: str | None = Field(default=None, max_length=3000)


class ReportUpdateRequest(BaseModel):
    status: ReportStatus
    resolved_by_id: uuid.UUID | None = None


class ReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    reporter_id: uuid.UUID
    target_type: str
    target_id: uuid.UUID
    reason: str
    details: str | None
    status: ReportStatus
    resolved_by_id: uuid.UUID | None
    created_at: datetime


class NotificationCreateRequest(BaseModel):
    user_id: uuid.UUID
    notification_type: str = Field(min_length=2, max_length=64)
    title: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1, max_length=2000)
    data: dict[str, Any] | None = None


class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    notification_type: str
    title: str
    body: str
    data: dict[str, Any] | None
    is_read: bool
    read_at: datetime | None
    created_at: datetime
