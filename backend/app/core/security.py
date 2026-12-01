"""Clerk JWT verification utilities for HTTP and WebSocket authentication."""

from dataclasses import dataclass
from functools import lru_cache

import jwt
from jwt import InvalidTokenError, PyJWKClient

from app.core.config import Settings, get_settings
from app.core.exceptions import AuthenticationError


@dataclass(frozen=True)
class AuthenticatedPrincipal:
    """Verified identity claims extracted from a Clerk session JWT."""

    clerk_user_id: str
    email: str | None
    session_id: str | None


class ClerkTokenVerifier:
    """Verifies Clerk-issued RS256 JWTs against the configured JWKS endpoint."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._jwks_client: PyJWKClient | None = (
            PyJWKClient(settings.clerk_jwks_url, cache_keys=True)
            if settings.clerk_jwks_url
            else None
        )

    def verify_token(self, token: str) -> AuthenticatedPrincipal:
        """Verify a raw Bearer/session JWT and return its authenticated principal."""
        if not token:
            raise AuthenticationError("Missing authentication token.")
        if self._jwks_client is None:
            raise AuthenticationError(
                "Clerk JWKS URL is not configured on the backend."
            )

        try:
            signing_key = self._jwks_client.get_signing_key_from_jwt(token)
            decode_options: dict[str, object] = {
                "verify_signature": True,
                "verify_exp": True,
                "verify_nbf": True,
                "require": ["sub", "exp"],
            }
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=["RS256"],
                issuer=self._settings.clerk_issuer or None,
                options=decode_options,
            )
        except InvalidTokenError as exc:
            raise AuthenticationError(f"Invalid or expired token: {exc}") from exc
        except Exception as exc:  # pragma: no cover - network/JWKS fetch safeguard
            raise AuthenticationError("Unable to verify authentication token.") from exc

        authorized_parties = self._settings.clerk_authorized_parties
        if authorized_parties:
            azp = payload.get("azp")
            if azp not in authorized_parties:
                raise AuthenticationError("Token authorized party is not permitted.")

        subject = payload.get("sub")
        if not isinstance(subject, str) or not subject:
            raise AuthenticationError("Token missing subject claim.")

        email = payload.get("email")
        session_id = payload.get("sid")
        return AuthenticatedPrincipal(
            clerk_user_id=subject,
            email=email if isinstance(email, str) else None,
            session_id=session_id if isinstance(session_id, str) else None,
        )


@lru_cache(maxsize=1)
def get_token_verifier() -> ClerkTokenVerifier:
    """Return a cached ClerkTokenVerifier bound to application settings."""
    return ClerkTokenVerifier(get_settings())
