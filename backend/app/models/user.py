"""User domain ORM model linking Clerk identities to PostgreSQL RBAC profiles."""

from typing import TYPE_CHECKING

from sqlalchemy import Boolean, Enum, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin, UUIDPrimaryKeyMixin
from app.models.enums import AccountStatus, UserRole

if TYPE_CHECKING:
    from app.models.favourite import Favourite
    from app.models.login_session import LoginSession
    from app.models.notification import Notification
    from app.models.property import Property
    from app.models.seller_kyc import SellerKYC
    from app.models.user_profile import UserProfile


def _enum_values(enum_cls: type[AccountStatus] | type[UserRole]) -> list[str]:
    return [member.value for member in enum_cls]


class User(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """EstatesConnect business user profile synchronized with Clerk identity."""

    __tablename__ = "users"

    clerk_user_id: Mapped[str] = mapped_column(
        String(128),
        unique=True,
        index=True,
        nullable=False,
    )
    email: Mapped[str] = mapped_column(
        String(320),
        unique=True,
        index=True,
        nullable=False,
    )
    full_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    role: Mapped[UserRole] = mapped_column(
        Enum(UserRole, name="user_role", values_callable=_enum_values),
        default=UserRole.BUYER,
        index=True,
        nullable=False,
    )
    account_status: Mapped[AccountStatus] = mapped_column(
        Enum(AccountStatus, name="account_status", values_callable=_enum_values),
        default=AccountStatus.ACTIVE,
        index=True,
        nullable=False,
    )
    email_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    profile: Mapped["UserProfile | None"] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        uselist=False,
    )
    kyc_submissions: Mapped[list["SellerKYC"]] = relationship(
        back_populates="user",
        foreign_keys="SellerKYC.user_id",
        cascade="all, delete-orphan",
    )
    properties: Mapped[list["Property"]] = relationship(
        back_populates="seller",
        cascade="all, delete-orphan",
    )
    favourites: Mapped[list["Favourite"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )
    notifications: Mapped[list["Notification"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )
    login_sessions: Mapped[list["LoginSession"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )
