"""Authentication, onboarding, and RBAC security invariant tests."""

from httpx import AsyncClient


async def test_auth_me_requires_bearer_token(client: AsyncClient) -> None:
    response = await client.get("/api/v1/auth/me")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "authentication_error"


async def test_public_onboarding_rejects_admin_role(
    authenticated_client: AsyncClient,
) -> None:
    response = await authenticated_client.post(
        "/api/v1/auth/onboarding",
        json={"role": "admin", "full_name": "Unauthorized Admin"},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


async def test_public_onboarding_creates_buyer_profile_and_allows_me(
    authenticated_client: AsyncClient,
) -> None:
    onboard_response = await authenticated_client.post(
        "/api/v1/auth/onboarding",
        json={"role": "buyer", "full_name": "Alex Morgan"},
    )
    assert onboard_response.status_code == 201
    created = onboard_response.json()
    assert created["role"] == "buyer"
    assert created["clerk_user_id"] == "user_test_clerk_001"

    me_response = await authenticated_client.get("/api/v1/auth/me")
    assert me_response.status_code == 200
    assert me_response.json()["id"] == created["id"]
