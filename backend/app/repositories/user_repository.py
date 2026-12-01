"""User repository for PostgreSQL profile persistence."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User, UserRole
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    """Encapsulates SQLAlchemy queries for User records."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(session, User)

    async def get_by_clerk_id(self, clerk_user_id: str) -> User | None:
        """Look up a user profile by Clerk user identifier."""
        stmt = select(User).where(User.clerk_user_id == clerk_user_id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def create_user(
        self,
        *,
        clerk_user_id: str,
        email: str,
        role: UserRole,
        full_name: str | None = None,
    ) -> User:
        """Create and persist a new user profile."""
        user = User(
            clerk_user_id=clerk_user_id,
            email=email,
            role=role,
            full_name=full_name,
        )
        return await self.save(user)
