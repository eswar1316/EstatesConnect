"""Shared FastAPI dependency injectors for authentication, DB, services, and RBAC."""

from collections.abc import Callable, Coroutine
from typing import Annotated, Any

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AuthenticationError, AuthorizationError
from app.core.security import (
    AuthenticatedPrincipal,
    ClerkTokenVerifier,
    get_token_verifier,
)
from app.database.session import get_db
from app.models.user import User, UserRole
from app.repositories.engagement_repository import EngagementRepository
from app.repositories.property_repository import PropertyRepository
from app.repositories.user_repository import UserRepository
from app.services.engagement_service import EngagementService
from app.services.property_service import PropertyService
from app.services.user_service import UserService

bearer_scheme = HTTPBearer(auto_error=False)


def get_user_service(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> UserService:
    """Construct request-scoped UserService backed by PostgreSQL."""
    return UserService(UserRepository(db))


def get_property_service(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> PropertyService:
    """Construct request-scoped PropertyService backed by PostgreSQL."""
    return PropertyService(PropertyRepository(db), UserRepository(db))


def get_engagement_service(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> EngagementService:
    """Construct request-scoped EngagementService backed by PostgreSQL."""
    return EngagementService(
        EngagementRepository(db),
        UserRepository(db),
        PropertyRepository(db),
    )


async def get_current_principal(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    verifier: Annotated[ClerkTokenVerifier, Depends(get_token_verifier)],
) -> AuthenticatedPrincipal:
    """Verify Clerk Bearer JWT and extract the authenticated identity claims."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AuthenticationError("Missing Bearer authorization token.")
    return verifier.verify_token(credentials.credentials)


async def get_current_user(
    principal: Annotated[AuthenticatedPrincipal, Depends(get_current_principal)],
    user_service: Annotated[UserService, Depends(get_user_service)],
) -> User:
    """Resolve the PostgreSQL User profile for the authenticated Clerk principal."""
    return await user_service.get_profile_by_clerk_id(principal.clerk_user_id)


def require_roles(
    *allowed_roles: UserRole,
) -> Callable[[User], Coroutine[Any, Any, User]]:
    """Dependency factory enforcing PostgreSQL-backed RBAC permissions."""

    async def role_guard(
        current_user: Annotated[User, Depends(get_current_user)],
    ) -> User:
        if current_user.role not in allowed_roles:
            raise AuthorizationError(
                f"Role '{current_user.role.value}' is not permitted for this resource."
            )
        return current_user

    return role_guard
