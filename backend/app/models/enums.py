"""Shared SQLAlchemy domain enumerations for EstatesConnect."""

from enum import StrEnum


class UserRole(StrEnum):
    """Application authorization roles stored in PostgreSQL."""

    BUYER = "buyer"
    SELLER = "seller"
    ADMIN = "admin"


class AccountStatus(StrEnum):
    """Lifecycle status of an EstatesConnect user account."""

    ACTIVE = "active"
    SUSPENDED = "suspended"
    PENDING_VERIFICATION = "pending_verification"
    DEACTIVATED = "deactivated"


class VerificationStatus(StrEnum):
    """Review status for seller KYC and property legal documents."""

    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    RESUBMISSION_REQUIRED = "resubmission_required"


class PropertyType(StrEnum):
    """Supported real estate property categories."""

    VILLA = "villa"
    PENTHOUSE = "penthouse"
    TOWNHOUSE = "townhouse"
    CONDO = "condo"
    APARTMENT = "apartment"
    LAND = "land"
    COMMERCIAL = "commercial"


class ListingType(StrEnum):
    """Whether a property is listed for sale or rent."""

    SALE = "sale"
    RENT = "rent"


class PropertyStatus(StrEnum):
    """Publication lifecycle of a property listing."""

    DRAFT = "draft"
    PENDING_REVIEW = "pending_review"
    PUBLISHED = "published"
    UNDER_OFFER = "under_offer"
    SOLD = "sold"
    ARCHIVED = "archived"


class MediaType(StrEnum):
    """Supported Cloudinary media asset formats."""

    IMAGE = "image"
    PANORAMA_360 = "panorama_360"
    MODEL_3D_GLTF = "model_3d_gltf"
    VIDEO = "video"


class VisitType(StrEnum):
    """Supported property tour formats."""

    IN_PERSON = "in_person"
    VIRTUAL_3D_GUIDED = "virtual_3d_guided"


class VisitStatus(StrEnum):
    """Scheduling lifecycle for property visit requests."""

    PENDING = "pending"
    CONFIRMED = "confirmed"
    DECLINED = "declined"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class OfferStatus(StrEnum):
    """Negotiation status for buyer offers."""

    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    COUNTERED = "countered"
    WITHDRAWN = "withdrawn"
    EXPIRED = "expired"


class TransactionStatus(StrEnum):
    """Admin-supervised transaction lifecycle."""

    INITIATED = "initiated"
    ESCROW = "escrow"
    UNDER_SUPERVISION = "under_supervision"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class ReportStatus(StrEnum):
    """Moderation status for abuse/fraud reports."""

    OPEN = "open"
    INVESTIGATING = "investigating"
    RESOLVED = "resolved"
    DISMISSED = "dismissed"
