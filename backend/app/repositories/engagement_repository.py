"""Repositories for favourites, messaging, visits, offers, transactions, reports, and audits."""

import uuid

from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit_log import AuditLog
from app.models.conversation import Conversation
from app.models.favourite import Favourite
from app.models.message import Message
from app.models.notification import Notification
from app.models.offer import Offer
from app.models.report import Report
from app.models.transaction import Transaction
from app.models.visit_request import VisitRequest
from app.repositories.base import BaseRepository


class EngagementRepository(BaseRepository[Favourite]):
    """Data access for buyer-seller interactions and platform activity tables."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(session, Favourite)

    async def get_favourite(
        self, user_id: uuid.UUID, property_id: uuid.UUID
    ) -> Favourite | None:
        stmt = select(Favourite).where(
            Favourite.user_id == user_id,
            Favourite.property_id == property_id,
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_favourites(
        self, user_id: uuid.UUID, *, offset: int, limit: int
    ) -> tuple[list[Favourite], int]:
        stmt = (
            select(Favourite)
            .where(Favourite.user_id == user_id)
            .order_by(Favourite.created_at.desc())
        )
        return await self.paginate_query(stmt, offset=offset, limit=limit)

    async def get_conversation(
        self, conversation_id: uuid.UUID
    ) -> Conversation | None:
        stmt = select(Conversation).where(Conversation.id == conversation_id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def find_conversation(
        self, property_id: uuid.UUID, buyer_id: uuid.UUID, seller_id: uuid.UUID
    ) -> Conversation | None:
        stmt = select(Conversation).where(
            Conversation.property_id == property_id,
            Conversation.buyer_id == buyer_id,
            Conversation.seller_id == seller_id,
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def save_conversation(self, conv: Conversation) -> Conversation:
        self._session.add(conv)
        await self._session.commit()
        await self._session.refresh(conv)
        return conv

    async def list_conversations_for_user(
        self, user_id: uuid.UUID, *, offset: int, limit: int
    ) -> tuple[list[Conversation], int]:
        stmt = (
            select(Conversation)
            .where(
                or_(
                    Conversation.buyer_id == user_id,
                    Conversation.seller_id == user_id,
                )
            )
            .order_by(Conversation.created_at.desc())
        )
        count_repo = BaseRepository(self._session, Conversation)
        return await count_repo.paginate_query(stmt, offset=offset, limit=limit)

    async def save_message(self, msg: Message) -> Message:
        self._session.add(msg)
        await self._session.commit()
        await self._session.refresh(msg)
        return msg

    async def list_messages(
        self, conversation_id: uuid.UUID, *, offset: int, limit: int
    ) -> tuple[list[Message], int]:
        stmt = (
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at.asc())
        )
        msg_repo = BaseRepository(self._session, Message)
        return await msg_repo.paginate_query(stmt, offset=offset, limit=limit)

    async def save_visit(self, visit: VisitRequest) -> VisitRequest:
        self._session.add(visit)
        await self._session.commit()
        await self._session.refresh(visit)
        return visit

    async def get_visit(self, visit_id: uuid.UUID) -> VisitRequest | None:
        stmt = select(VisitRequest).where(VisitRequest.id == visit_id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_visits(
        self,
        *,
        property_id: uuid.UUID | None = None,
        user_id: uuid.UUID | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[VisitRequest], int]:
        stmt = select(VisitRequest).order_by(VisitRequest.scheduled_at.asc())
        if property_id is not None:
            stmt = stmt.where(VisitRequest.property_id == property_id)
        if user_id is not None:
            stmt = stmt.where(
                or_(VisitRequest.buyer_id == user_id, VisitRequest.seller_id == user_id)
            )
        repo = BaseRepository(self._session, VisitRequest)
        return await repo.paginate_query(stmt, offset=offset, limit=limit)

    async def save_offer(self, offer: Offer) -> Offer:
        self._session.add(offer)
        await self._session.commit()
        await self._session.refresh(offer)
        return offer

    async def get_offer(self, offer_id: uuid.UUID) -> Offer | None:
        stmt = select(Offer).where(Offer.id == offer_id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_offers(
        self,
        *,
        property_id: uuid.UUID | None = None,
        user_id: uuid.UUID | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[Offer], int]:
        stmt = select(Offer).order_by(Offer.created_at.desc())
        if property_id is not None:
            stmt = stmt.where(Offer.property_id == property_id)
        if user_id is not None:
            stmt = stmt.where(or_(Offer.buyer_id == user_id, Offer.seller_id == user_id))
        repo = BaseRepository(self._session, Offer)
        return await repo.paginate_query(stmt, offset=offset, limit=limit)

    async def save_transaction(self, tx: Transaction) -> Transaction:
        self._session.add(tx)
        await self._session.commit()
        await self._session.refresh(tx)
        return tx

    async def get_transaction(self, tx_id: uuid.UUID) -> Transaction | None:
        stmt = select(Transaction).where(Transaction.id == tx_id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_transactions(
        self, *, offset: int = 0, limit: int = 20
    ) -> tuple[list[Transaction], int]:
        repo = BaseRepository(self._session, Transaction)
        return await repo.list_all_paginated(
            offset=offset, limit=limit, order_by=Transaction.created_at.desc()
        )

    async def save_report(self, report: Report) -> Report:
        self._session.add(report)
        await self._session.commit()
        await self._session.refresh(report)
        return report

    async def get_report(self, report_id: uuid.UUID) -> Report | None:
        stmt = select(Report).where(Report.id == report_id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_reports(
        self, *, offset: int = 0, limit: int = 20
    ) -> tuple[list[Report], int]:
        repo = BaseRepository(self._session, Report)
        return await repo.list_all_paginated(
            offset=offset, limit=limit, order_by=Report.created_at.desc()
        )

    async def save_notification(self, notif: Notification) -> Notification:
        self._session.add(notif)
        await self._session.commit()
        await self._session.refresh(notif)
        return notif

    async def get_notification(self, notif_id: uuid.UUID) -> Notification | None:
        stmt = select(Notification).where(Notification.id == notif_id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_notifications(
        self, user_id: uuid.UUID, *, offset: int = 0, limit: int = 20
    ) -> tuple[list[Notification], int]:
        stmt = (
            select(Notification)
            .where(Notification.user_id == user_id)
            .order_by(Notification.created_at.desc())
        )
        repo = BaseRepository(self._session, Notification)
        return await repo.paginate_query(stmt, offset=offset, limit=limit)

    async def record_audit_log(self, log: AuditLog) -> AuditLog:
        self._session.add(log)
        await self._session.commit()
        await self._session.refresh(log)
        return log
