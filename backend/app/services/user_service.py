"""User domain business logic, Clerk synchronization, extended profiles, and seller KYC."""

import uuid

from app.core.exceptions import AuthorizationError, ConflictError, NotFoundError
from app.core.security import AuthenticatedPrincipal
from app.models.enums import UserRole
from app.models.seller_kyc import SellerKYC
from app.models.user import User
from app.models.user_profile import UserProfile
from app.repositories.user_repository import UserRepository
from app.schemas.user import (
    OnboardingRequest,
    SellerKYCSubmitRequest,
    UserCreateRequest,
    UserProfileUpsertRequest,
    UserUpdateRequest,
)


class UserService:
    """Coordinates user identity onboarding, profiles, and seller KYC."""

    def __init__(self, user_repo: UserRepository) -> None:
        self._user_repo = user_repo

    async def get_profile_by_clerk_id(self, clerk_user_id: str) -> User:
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
        requested_role = UserRole(payload.role.value)
        if requested_role == UserRole.ADMIN:
            raise AuthorizationError("Public admin registration is prohibited.")

        existing = await self._user_repo.get_by_clerk_id(principal.clerk_user_id)
        if existing is not None:
            raise ConflictError("User profile already exists.")

        resolved_email = (
            principal.email or f"{principal.clerk_user_id}@placeholder.clerk.local"
        )
        return await self._user_repo.create_user(
            clerk_user_id=principal.clerk_user_id,
            email=resolved_email,
            role=requested_role,
            full_name=payload.full_name,
        )

    async def create_user(self, payload: UserCreateRequest) -> User:
        if await self._user_repo.get_by_clerk_id(payload.clerk_user_id) is not None:
            raise ConflictError("User with this clerk_user_id already exists.")
        if await self._user_repo.get_by_email(payload.email) is not None:
            raise ConflictError("User with this email already exists.")
        requested_role = UserRole(payload.role.value)
        if requested_role == UserRole.ADMIN:
            raise AuthorizationError("Public admin registration is prohibited.")
        return await self._user_repo.create_user(
            clerk_user_id=payload.clerk_user_id,
            email=payload.email,
            role=requested_role,
            full_name=payload.full_name,
            email_verified=payload.email_verified,
        )

    async def get_user(self, user_id: uuid.UUID) -> User:
        user = await self._user_repo.get_by_id(user_id)
        if user is None:
            raise NotFoundError("User not found.")
        return user

    async def list_users(
        self, *, role: UserRole | None = None, offset: int = 0, limit: int = 20
    ) -> tuple[list[User], int]:
        return await self._user_repo.list_users(role=role, offset=offset, limit=limit)

    async def update_user(
        self, user_id: uuid.UUID, payload: UserUpdateRequest
    ) -> User:
        user = await self.get_user(user_id)
        if payload.full_name is not None:
            user.full_name = payload.full_name
        if payload.account_status is not None:
            user.account_status = payload.account_status
        if payload.email_verified is not None:
            user.email_verified = payload.email_verified
        return await self._user_repo.save(user)

    async def upsert_extended_profile(
        self, user_id: uuid.UUID, payload: UserProfileUpsertRequest
    ) -> UserProfile:
        await self.get_user(user_id)
        profile = await self._user_repo.get_profile(user_id)
        if profile is None:
            profile = UserProfile(user_id=user_id)
        profile.phone_number = payload.phone_number
        profile.avatar_url = payload.avatar_url
        profile.bio = payload.bio
        profile.city = payload.city
        profile.state = payload.state
        profile.country = payload.country
        profile.preferred_currency = payload.preferred_currency
        profile.notification_preferences = payload.notification_preferences
        return await self._user_repo.save_profile(profile)

    async def get_extended_profile(self, user_id: uuid.UUID) -> UserProfile:
        profile = await self._user_repo.get_profile(user_id)
        if profile is None:
            raise NotFoundError("Extended user profile not found.")
        return profile

    async def submit_kyc(self, payload: SellerKYCSubmitRequest) -> SellerKYC:
        await self.get_user(payload.user_id)
        kyc = SellerKYC(
            user_id=payload.user_id,
            document_type=payload.document_type,
            document_number_last4=payload.document_number_last4,
            storage_path=payload.storage_path,
        )
        return await self._user_repo.create_kyc(kyc)

    async def list_kyc(self, user_id: uuid.UUID) -> list[SellerKYC]:
        await self.get_user(user_id)
        return await self._user_repo.list_kyc_by_user(user_id)
