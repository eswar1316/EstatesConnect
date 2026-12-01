"""Property listing, media, document, and amenity business logic."""

import re
import uuid

from app.core.exceptions import NotFoundError
from app.models.property import Property
from app.models.property_amenity import PropertyAmenity
from app.models.property_document import PropertyDocument
from app.models.property_media import PropertyMedia
from app.repositories.property_repository import PropertyRepository
from app.repositories.user_repository import UserRepository
from app.schemas.property import (
    PropertyAmenityCreateRequest,
    PropertyCreateRequest,
    PropertyDocumentCreateRequest,
    PropertyFilterParams,
    PropertyMediaCreateRequest,
    PropertyUpdateRequest,
)


def _slugify(title: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "property"
    suffix = uuid.uuid4().hex[:8]
    return f"{base[:220]}-{suffix}"


class PropertyService:
    """Coordinates property CRUD, filtering, media, documents, and amenities."""

    def __init__(
        self,
        property_repo: PropertyRepository,
        user_repo: UserRepository,
    ) -> None:
        self._property_repo = property_repo
        self._user_repo = user_repo

    async def create_property(self, payload: PropertyCreateRequest) -> Property:
        seller = await self._user_repo.get_by_id(payload.seller_id)
        if seller is None:
            raise NotFoundError("Seller user not found.")

        prop = Property(
            seller_id=payload.seller_id,
            title=payload.title,
            slug=_slugify(payload.title),
            description=payload.description,
            property_type=payload.property_type,
            listing_type=payload.listing_type,
            price=payload.price,
            currency=payload.currency,
            bedrooms=payload.bedrooms,
            bathrooms=payload.bathrooms,
            area_sqft=payload.area_sqft,
            address_line=payload.address_line,
            city=payload.city,
            state=payload.state,
            country=payload.country,
            postal_code=payload.postal_code,
            latitude=payload.latitude,
            longitude=payload.longitude,
            has_3d_model=payload.has_3d_model,
            has_360_tour=payload.has_360_tour,
        )
        return await self._property_repo.save(prop)

    async def get_property(self, property_id: uuid.UUID) -> Property:
        prop = await self._property_repo.get_by_id(property_id)
        if prop is None:
            raise NotFoundError("Property listing not found.")
        return prop

    async def list_properties(
        self,
        filters: PropertyFilterParams,
        *,
        offset: int,
        limit: int,
    ) -> tuple[list[Property], int]:
        return await self._property_repo.list_filtered(
            filters, offset=offset, limit=limit
        )

    async def update_property(
        self,
        property_id: uuid.UUID,
        payload: PropertyUpdateRequest,
    ) -> Property:
        prop = await self.get_property(property_id)
        updates = payload.model_dump(exclude_unset=True)
        for field, value in updates.items():
            setattr(prop, field, value)
        return await self._property_repo.save(prop)

    async def delete_property(self, property_id: uuid.UUID) -> None:
        prop = await self.get_property(property_id)
        await self._property_repo.delete(prop)

    async def add_media(
        self, property_id: uuid.UUID, payload: PropertyMediaCreateRequest
    ) -> PropertyMedia:
        await self.get_property(property_id)
        media = PropertyMedia(
            property_id=property_id,
            media_type=payload.media_type,
            url=payload.url,
            public_id=payload.public_id,
            caption=payload.caption,
            sort_order=payload.sort_order,
            is_primary=payload.is_primary,
        )
        return await self._property_repo.add_media(media)

    async def list_media(self, property_id: uuid.UUID) -> list[PropertyMedia]:
        await self.get_property(property_id)
        return await self._property_repo.list_media(property_id)

    async def add_document(
        self, property_id: uuid.UUID, payload: PropertyDocumentCreateRequest
    ) -> PropertyDocument:
        await self.get_property(property_id)
        doc = PropertyDocument(
            property_id=property_id,
            document_type=payload.document_type,
            storage_path=payload.storage_path,
            notes=payload.notes,
        )
        return await self._property_repo.add_document(doc)

    async def list_documents(self, property_id: uuid.UUID) -> list[PropertyDocument]:
        await self.get_property(property_id)
        return await self._property_repo.list_documents(property_id)

    async def add_amenity(
        self, property_id: uuid.UUID, payload: PropertyAmenityCreateRequest
    ) -> PropertyAmenity:
        await self.get_property(property_id)
        amenity = PropertyAmenity(
            property_id=property_id,
            name=payload.name,
            category=payload.category,
        )
        return await self._property_repo.add_amenity(amenity)

    async def list_amenities(self, property_id: uuid.UUID) -> list[PropertyAmenity]:
        await self.get_property(property_id)
        return await self._property_repo.list_amenities(property_id)
