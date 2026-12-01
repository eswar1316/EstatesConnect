"""User, user_profiles, and seller_kyc repository layer."""

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import UserRole
from app.models.seller_kyc import SellerKYC
from app.models.user import User
from app.models.user_profile import UserProfile
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    """Encapsulates SQLAlchemy queries for User, UserProfile, and SellerKYC."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(session, User)

    async def get_by_clerk_id(self, clerk_user_id: str) -> User | None:
        """Look up a user profile by Clerk user identifier."""
        stmt = select(User).where(User.clerk_user_id == clerk_user_id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_email(self, email: str) -> User | None:
        """Look up a user by email address."""
        stmt = select(User).where(User.email == email)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_users(
        self,
        *,
        role: UserRole | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[User], int]:
        """List users with optional role filtering and pagination."""
        stmt = select(User).order_by(User.created_at.desc())
        if role is not None:
            stmt = stmt.where(User.role == role)
        return await self.paginate_query(stmt, offset=offset, limit=limit)

    async def create_user(
        self,
        *,
        clerk_user_id: str,
        email: str,
        role: UserRole,
        full_name: str | None = None,
        email_verified: bool = False,
    ) -> User:
        """Create and persist a new user profile."""
        user = User(
            clerk_user_id=clerk_user_id,
            email=email,
            role=role,
            full_name=full_name,
            email_verified=email_verified,
        )
        return await self.save(user)

    async def get_profile(self, user_id: uuid.UUID) -> UserProfile | None:
        """Fetch extended user_profiles row for a user."""
        stmt = select(UserProfile).where(UserProfile.user_id == user_id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def save_profile(self, profile: UserProfile) -> UserProfile:
        """Persist a UserProfile instance."""
        self._session.add(profile)
        await self._session.commit()
        await self._session.refresh(profile)
        return profile

    async def create_kyc(self, kyc: SellerKYC) -> SellerKYC:
        """Persist a SellerKYC submission."""
        self._session.add(kyc)
        await self._session.commit()
        await self._session.refresh(kyc)
        return kyc

    async def list_kyc_by_user(self, user_id: uuid.UUID) -> list[SellerKYC]:
        """List SellerKYC records for a seller."""
        stmt = (
            select(SellerKYC)
            .where(SellerKYC.user_id == user_id)
            .order_by(SellerKYC.created_at.desc())
        )
        result = await self._session.execute(stmt)
        return list(result.scalars().all())
