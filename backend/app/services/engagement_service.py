"""Service layer for favourites, messaging, visits, offers, transactions, and notifications."""

import uuid
from datetime import UTC, datetime

from app.core.exceptions import ConflictError, NotFoundError
from app.models.conversation import Conversation
from app.models.enums import TransactionStatus
from app.models.favourite import Favourite
from app.models.message import Message
from app.models.notification import Notification
from app.models.offer import Offer
from app.models.report import Report
from app.models.transaction import Transaction
from app.models.visit_request import VisitRequest
from app.repositories.engagement_repository import EngagementRepository
from app.repositories.property_repository import PropertyRepository
from app.repositories.user_repository import UserRepository
from app.schemas.engagement import (
    ConversationCreateRequest,
    FavouriteCreateRequest,
    MessageCreateRequest,
    NotificationCreateRequest,
    OfferCreateRequest,
    OfferUpdateRequest,
    ReportCreateRequest,
    ReportUpdateRequest,
    TransactionCreateRequest,
    TransactionUpdateRequest,
    VisitRequestCreate,
    VisitRequestUpdate,
)


class EngagementService:
    """Coordinates buyer-seller interactions and transactional persistence."""

    def __init__(
        self,
        repo: EngagementRepository,
        user_repo: UserRepository,
        property_repo: PropertyRepository,
    ) -> None:
        self._repo = repo
        self._user_repo = user_repo
        self._property_repo = property_repo

    async def add_favourite(self, payload: FavouriteCreateRequest) -> Favourite:
        if await self._user_repo.get_by_id(payload.user_id) is None:
            raise NotFoundError("User not found.")
        if await self._property_repo.get_by_id(payload.property_id) is None:
            raise NotFoundError("Property not found.")
        existing = await self._repo.get_favourite(payload.user_id, payload.property_id)
        if existing is not None:
            raise ConflictError("Property is already in favourites.")
        fav = Favourite(user_id=payload.user_id, property_id=payload.property_id)
        return await self._repo.save(fav)

    async def remove_favourite(
        self, user_id: uuid.UUID, property_id: uuid.UUID
    ) -> None:
        existing = await self._repo.get_favourite(user_id, property_id)
        if existing is None:
            raise NotFoundError("Favourite record not found.")
        await self._repo.delete(existing)

    async def list_favourites(
        self, user_id: uuid.UUID, *, offset: int, limit: int
    ) -> tuple[list[Favourite], int]:
        return await self._repo.list_favourites(user_id, offset=offset, limit=limit)

    async def get_or_create_conversation(
        self, payload: ConversationCreateRequest
    ) -> Conversation:
        if await self._property_repo.get_by_id(payload.property_id) is None:
            raise NotFoundError("Property not found.")
        existing = await self._repo.find_conversation(
            payload.property_id, payload.buyer_id, payload.seller_id
        )
        if existing is not None:
            return existing
        conv = Conversation(
            property_id=payload.property_id,
            buyer_id=payload.buyer_id,
            seller_id=payload.seller_id,
        )
        return await self._repo.save_conversation(conv)

    async def list_conversations(
        self, user_id: uuid.UUID, *, offset: int, limit: int
    ) -> tuple[list[Conversation], int]:
        return await self._repo.list_conversations_for_user(
            user_id, offset=offset, limit=limit
        )

    async def send_message(
        self, conversation_id: uuid.UUID, payload: MessageCreateRequest
    ) -> Message:
        conv = await self._repo.get_conversation(conversation_id)
        if conv is None:
            raise NotFoundError("Conversation not found.")
        msg = Message(
            conversation_id=conversation_id,
            sender_id=payload.sender_id,
            body=payload.body,
        )
        saved = await self._repo.save_message(msg)
        conv.last_message_at = datetime.now(UTC)
        await self._repo.save_conversation(conv)
        return saved

    async def list_messages(
        self, conversation_id: uuid.UUID, *, offset: int, limit: int
    ) -> tuple[list[Message], int]:
        if await self._repo.get_conversation(conversation_id) is None:
            raise NotFoundError("Conversation not found.")
        return await self._repo.list_messages(
            conversation_id, offset=offset, limit=limit
        )

    async def create_visit(self, payload: VisitRequestCreate) -> VisitRequest:
        if await self._property_repo.get_by_id(payload.property_id) is None:
            raise NotFoundError("Property not found.")
        visit = VisitRequest(
            property_id=payload.property_id,
            buyer_id=payload.buyer_id,
            seller_id=payload.seller_id,
            visit_type=payload.visit_type,
            scheduled_at=payload.scheduled_at,
            notes=payload.notes,
        )
        return await self._repo.save_visit(visit)

    async def update_visit(
        self, visit_id: uuid.UUID, payload: VisitRequestUpdate
    ) -> VisitRequest:
        visit = await self._repo.get_visit(visit_id)
        if visit is None:
            raise NotFoundError("Visit request not found.")
        visit.status = payload.status
        if payload.notes is not None:
            visit.notes = payload.notes
        return await self._repo.save_visit(visit)

    async def list_visits(
        self,
        *,
        property_id: uuid.UUID | None = None,
        user_id: uuid.UUID | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[VisitRequest], int]:
        return await self._repo.list_visits(
            property_id=property_id, user_id=user_id, offset=offset, limit=limit
        )

    async def create_offer(self, payload: OfferCreateRequest) -> Offer:
        if await self._property_repo.get_by_id(payload.property_id) is None:
            raise NotFoundError("Property not found.")
        offer = Offer(
            property_id=payload.property_id,
            buyer_id=payload.buyer_id,
            seller_id=payload.seller_id,
            amount=payload.amount,
            currency=payload.currency,
            message=payload.message,
            expires_at=payload.expires_at,
        )
        return await self._repo.save_offer(offer)

    async def update_offer(
        self, offer_id: uuid.UUID, payload: OfferUpdateRequest
    ) -> Offer:
        offer = await self._repo.get_offer(offer_id)
        if offer is None:
            raise NotFoundError("Offer not found.")
        offer.status = payload.status
        if payload.message is not None:
            offer.message = payload.message
        return await self._repo.save_offer(offer)

    async def list_offers(
        self,
        *,
        property_id: uuid.UUID | None = None,
        user_id: uuid.UUID | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[Offer], int]:
        return await self._repo.list_offers(
            property_id=property_id, user_id=user_id, offset=offset, limit=limit
        )

    async def create_transaction(
        self, payload: TransactionCreateRequest
    ) -> Transaction:
        if await self._property_repo.get_by_id(payload.property_id) is None:
            raise NotFoundError("Property not found.")
        tx = Transaction(
            property_id=payload.property_id,
            offer_id=payload.offer_id,
            buyer_id=payload.buyer_id,
            seller_id=payload.seller_id,
            agreed_amount=payload.agreed_amount,
            currency=payload.currency,
        )
        return await self._repo.save_transaction(tx)

    async def update_transaction(
        self, tx_id: uuid.UUID, payload: TransactionUpdateRequest
    ) -> Transaction:
        tx = await self._repo.get_transaction(tx_id)
        if tx is None:
            raise NotFoundError("Transaction not found.")
        tx.status = payload.status
        if payload.status == TransactionStatus.COMPLETED:
            tx.closed_at = datetime.now(UTC)
        return await self._repo.save_transaction(tx)

    async def list_transactions(
        self, *, offset: int = 0, limit: int = 20
    ) -> tuple[list[Transaction], int]:
        return await self._repo.list_transactions(offset=offset, limit=limit)

    async def create_report(self, payload: ReportCreateRequest) -> Report:
        report = Report(
            reporter_id=payload.reporter_id,
            target_type=payload.target_type,
            target_id=payload.target_id,
            reason=payload.reason,
            details=payload.details,
        )
        return await self._repo.save_report(report)

    async def update_report(
        self, report_id: uuid.UUID, payload: ReportUpdateRequest
    ) -> Report:
        report = await self._repo.get_report(report_id)
        if report is None:
            raise NotFoundError("Report not found.")
        report.status = payload.status
        report.resolved_by_id = payload.resolved_by_id
        return await self._repo.save_report(report)

    async def list_reports(
        self, *, offset: int = 0, limit: int = 20
    ) -> tuple[list[Report], int]:
        return await self._repo.list_reports(offset=offset, limit=limit)

    async def create_notification(
        self, payload: NotificationCreateRequest
    ) -> Notification:
        notif = Notification(
            user_id=payload.user_id,
            notification_type=payload.notification_type,
            title=payload.title,
            body=payload.body,
            data=payload.data,
        )
        return await self._repo.save_notification(notif)

    async def mark_notification_read(self, notif_id: uuid.UUID) -> Notification:
        notif = await self._repo.get_notification(notif_id)
        if notif is None:
            raise NotFoundError("Notification not found.")
        notif.is_read = True
        notif.read_at = datetime.now(UTC)
        return await self._repo.save_notification(notif)

    async def list_notifications(
        self, user_id: uuid.UUID, *, offset: int = 0, limit: int = 20
    ) -> tuple[list[Notification], int]:
        return await self._repo.list_notifications(
            user_id, offset=offset, limit=limit
        )
