"""Authentication and role onboarding endpoints (Clerk JWT -> PostgreSQL)."""

from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.api.deps import get_current_principal, get_current_user, get_user_service
from app.core.security import AuthenticatedPrincipal
from app.models.user import User
from app.schemas.user import OnboardingRequest, UserProfileResponse
from app.services.user_service import UserService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.get("/me", response_model=UserProfileResponse)
async def read_current_user(
    current_user: Annotated[User, Depends(get_current_user)],
) -> User:
    """Return the authenticated user's PostgreSQL profile and role."""
    return current_user


@router.post(
    "/onboarding",
    response_model=UserProfileResponse,
    status_code=status.HTTP_201_CREATED,
)
async def onboard_user(
    payload: OnboardingRequest,
    principal: Annotated[AuthenticatedPrincipal, Depends(get_current_principal)],
    user_service: Annotated[UserService, Depends(get_user_service)],
) -> User:
    """Register a Clerk-authenticated user as a Buyer or Seller (never Admin)."""
    return await user_service.complete_onboarding(principal, payload)
