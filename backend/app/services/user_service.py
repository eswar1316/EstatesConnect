"""User domain business logic and Clerk-to-PostgreSQL synchronization."""

from app.core.exceptions import AuthorizationError, ConflictError, NotFoundError
from app.core.security import AuthenticatedPrincipal
from app.models.user import User, UserRole
from app.repositories.user_repository import UserRepository
from app.schemas.user import OnboardingRequest


class UserService:
    """Coordinates user identity onboarding and profile retrieval."""

    def __init__(self, user_repo: UserRepository) -> None:
        self._user_repo = user_repo

    async def get_profile_by_clerk_id(self, clerk_user_id: str) -> User:
        """Return an existing active user profile or raise NotFoundError."""
        user = await self._user_repo.get_by_clerk_id(clerk_user_id)
        if user is None:
            raise NotFoundError("User profile has not been onboarded yet.")
        if not user.is_active:
            raise AuthorizationError("User account is inactive.")
        return user

    async def complete_onboarding(
        self,
        principal: AuthenticatedPrincipal,
        payload: OnboardingRequest,
    ) -> User:
        """Create an initial Buyer or Seller profile for a Clerk-authenticated user."""
        requested_role = UserRole(payload.role.value)
        if requested_role == UserRole.ADMIN:
            raise AuthorizationError("Public admin registration is prohibited.")

        existing = await self._user_repo.get_by_clerk_id(principal.clerk_user_id)
        if existing is not None:
            raise ConflictError("User profile already exists.")

        resolved_email = principal.email or f"{principal.clerk_user_id}@placeholder.clerk.local"
        return await self._user_repo.create_user(
            clerk_user_id=principal.clerk_user_id,
            email=resolved_email,
            role=requested_role,
            full_name=payload.full_name,
        )
