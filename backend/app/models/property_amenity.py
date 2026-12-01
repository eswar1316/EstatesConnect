"""Property amenities ORM model."""

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:
    from app.models.property import Property


class PropertyAmenity(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Amenities attached to a property listing."""

    __tablename__ = "property_amenities"
    __table_args__ = (
        UniqueConstraint("property_id", "name", name="uq_property_amenity_name"),
    )

    property_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("properties.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    category: Mapped[str | None] = mapped_column(String(64), nullable=True)

    property: Mapped["Property"] = relationship(back_populates="amenities")
