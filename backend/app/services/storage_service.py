"""Storage adapter boundaries for Cloudinary (media) and Supabase Private Storage (docs)."""

from dataclasses import dataclass

from app.core.config import Settings


@dataclass(frozen=True)
class StorageTargets:
    """Describes configured storage provider readiness without exposing secrets."""

    cloudinary_configured: bool
    supabase_private_configured: bool
    supabase_private_bucket: str


class StorageService:
    """Facade enforcing storage separation between public property media and private docs."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def get_status(self) -> StorageTargets:
        """Report whether media and private document storage providers are configured."""
        return StorageTargets(
            cloudinary_configured=bool(
                self._settings.cloudinary_cloud_name
                and self._settings.cloudinary_api_key
                and self._settings.cloudinary_api_secret
            ),
            supabase_private_configured=bool(
                self._settings.supabase_url and self._settings.supabase_service_role_key
            ),
            supabase_private_bucket=self._settings.supabase_private_bucket,
        )
