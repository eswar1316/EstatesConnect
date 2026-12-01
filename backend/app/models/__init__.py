"""ORM models package. Import all 17 models here for Alembic metadata discovery."""

from app.models.audit_log import AuditLog
from app.models.conversation import Conversation
from app.models.enums import (
    AccountStatus,
    ListingType,
    MediaType,
    OfferStatus,
    PropertyStatus,
    PropertyType,
    ReportStatus,
    TransactionStatus,
    UserRole,
    VerificationStatus,
    VisitStatus,
    VisitType,
)
from app.models.favourite import Favourite
from app.models.login_session import LoginSession
from app.models.message import Message
from app.models.notification import Notification
from app.models.offer import Offer
from app.models.property import Property
from app.models.property_amenity import PropertyAmenity
from app.models.property_document import PropertyDocument
from app.models.property_media import PropertyMedia
from app.models.report import Report
from app.models.seller_kyc import SellerKYC
from app.models.transaction import Transaction
from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.visit_request import VisitRequest

__all__ = [
    "AccountStatus",
    "AuditLog",
    "Conversation",
    "Favourite",
    "ListingType",
    "LoginSession",
    "MediaType",
    "Message",
    "Notification",
    "Offer",
    "OfferStatus",
    "Property",
    "PropertyAmenity",
    "PropertyDocument",
    "PropertyMedia",
    "PropertyStatus",
    "PropertyType",
    "Report",
    "ReportStatus",
    "SellerKYC",
    "Transaction",
    "TransactionStatus",
    "User",
    "UserProfile",
    "UserRole",
    "VerificationStatus",
    "VisitRequest",
    "VisitStatus",
    "VisitType",
]
