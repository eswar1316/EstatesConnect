"""Property listing ORM model."""

import uuid
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Enum,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin, UUIDPrimaryKeyMixin
from app.models.enums import ListingType, PropertyStatus, PropertyType

if TYPE_CHECKING:
    from app.models.favourite import Favourite
    from app.models.property_amenity import PropertyAmenity
    from app.models.property_document import PropertyDocument
    from app.models.property_media import PropertyMedia
    from app.models.user import User


class Property(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Real estate listing owned by a verified seller."""

    __tablename__ = "properties"
    __table_args__ = (
        CheckConstraint("price >= 0", name="non_negative_price"),
        CheckConstraint("area_sqft > 0", name="positive_area_sqft"),
        CheckConstraint("bedrooms >= 0", name="non_negative_bedrooms"),
    )

    seller_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(280), unique=True, index=True, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    property_type: Mapped[PropertyType] = mapped_column(
        Enum(
            PropertyType,
            name="property_type",
            values_callable=lambda cls: [m.value for m in cls],
        ),
        index=True,
        nullable=False,
    )
    listing_type: Mapped[ListingType] = mapped_column(
        Enum(
            ListingType,
            name="listing_type",
            values_callable=lambda cls: [m.value for m in cls],
        ),
        default=ListingType.SALE,
        index=True,
        nullable=False,
    )
    status: Mapped[PropertyStatus] = mapped_column(
        Enum(
            PropertyStatus,
            name="property_status",
            values_callable=lambda cls: [m.value for m in cls],
        ),
        default=PropertyStatus.DRAFT,
        index=True,
        nullable=False,
    )
    price: Mapped[Decimal] = mapped_column(Numeric(14, 2), index=True, nullable=False)
    currency: Mapped[str] = mapped_column(String(10), default="USD", nullable=False)
    bedrooms: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    bathrooms: Mapped[Decimal] = mapped_column(Numeric(4, 1), default=0, nullable=False)
    area_sqft: Mapped[int] = mapped_column(Integer, nullable=False)
    address_line: Mapped[str] = mapped_column(String(255), nullable=False)
    city: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    state: Mapped[str] = mapped_column(String(120), nullable=False)
    country: Mapped[str] = mapped_column(String(120), nullable=False)
    postal_code: Mapped[str | None] = mapped_column(String(32), nullable=True)
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6), nullable=True)
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6), nullable=True)
    is_verified: Mapped[bool] = mapped_column(
        Boolean, default=False, index=True, nullable=False
    )
    has_3d_model: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    has_360_tour: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    seller: Mapped["User"] = relationship(back_populates="properties")
    documents: Mapped[list["PropertyDocument"]] = relationship(
        back_populates="property",
        cascade="all, delete-orphan",
    )
    media_items: Mapped[list["PropertyMedia"]] = relationship(
        back_populates="property",
        cascade="all, delete-orphan",
    )
    amenities: Mapped[list["PropertyAmenity"]] = relationship(
        back_populates="property",
        cascade="all, delete-orphan",
    )
    favourites: Mapped[list["Favourite"]] = relationship(
        back_populates="property",
        cascade="all, delete-orphan",
    )
