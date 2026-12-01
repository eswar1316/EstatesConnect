"""Saved favourite property ORM model."""

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:
    from app.models.property import Property
    from app.models.user import User


class Favourite(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Buyer-saved favourite property record."""

    __tablename__ = "favourites"
    __table_args__ = (
        UniqueConstraint("user_id", "property_id", name="uq_user_favourite_property"),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    property_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("properties.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )

    user: Mapped["User"] = relationship(back_populates="favourites")
    property: Mapped["Property"] = relationship(back_populates="favourites")
