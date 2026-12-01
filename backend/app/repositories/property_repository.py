"""Property, media, document, and amenity repository layer."""

import uuid

from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.property import Property
from app.models.property_amenity import PropertyAmenity
from app.models.property_document import PropertyDocument
from app.models.property_media import PropertyMedia
from app.repositories.base import BaseRepository
from app.schemas.property import PropertyFilterParams


class PropertyRepository(BaseRepository[Property]):
    """Encapsulates property listing CRUD, filtering, sorting, and child assets."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(session, Property)

    async def get_by_slug(self, slug: str) -> Property | None:
        stmt = select(Property).where(Property.slug == slug)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_filtered(
        self,
        filters: PropertyFilterParams,
        *,
        offset: int,
        limit: int,
    ) -> tuple[list[Property], int]:
        """List properties with dynamic filtering, sorting, and pagination."""
        stmt = select(Property)

        if filters.search:
            pattern = f"%{filters.search.strip()}%"
            stmt = stmt.where(
                or_(
                    Property.title.ilike(pattern),
                    Property.city.ilike(pattern),
                    Property.address_line.ilike(pattern),
                )
            )
        if filters.city:
            stmt = stmt.where(Property.city.ilike(f"%{filters.city.strip()}%"))
        if filters.property_type is not None:
            stmt = stmt.where(Property.property_type == filters.property_type)
        if filters.listing_type is not None:
            stmt = stmt.where(Property.listing_type == filters.listing_type)
        if filters.status is not None:
            stmt = stmt.where(Property.status == filters.status)
        if filters.min_price is not None:
            stmt = stmt.where(Property.price >= filters.min_price)
        if filters.max_price is not None:
            stmt = stmt.where(Property.price <= filters.max_price)
        if filters.min_bedrooms is not None:
            stmt = stmt.where(Property.bedrooms >= filters.min_bedrooms)
        if filters.is_verified is not None:
            stmt = stmt.where(Property.is_verified == filters.is_verified)
        if filters.has_3d_model is not None:
            stmt = stmt.where(Property.has_3d_model == filters.has_3d_model)
        if filters.has_360_tour is not None:
            stmt = stmt.where(Property.has_360_tour == filters.has_360_tour)

        sort_column = {
            "created_at": Property.created_at,
            "price": Property.price,
            "area_sqft": Property.area_sqft,
        }[filters.sort_by]

        stmt = stmt.order_by(
            sort_column.asc() if filters.sort_order == "asc" else sort_column.desc()
        )
        return await self.paginate_query(stmt, offset=offset, limit=limit)

    async def add_media(self, media: PropertyMedia) -> PropertyMedia:
        self._session.add(media)
        await self._session.commit()
        await self._session.refresh(media)
        return media

    async def list_media(self, property_id: uuid.UUID) -> list[PropertyMedia]:
        stmt = (
            select(PropertyMedia)
            .where(PropertyMedia.property_id == property_id)
            .order_by(PropertyMedia.sort_order.asc(), PropertyMedia.created_at.asc())
        )
        result = await self._session.execute(stmt)
        return list(result.scalars().all())

    async def add_document(self, document: PropertyDocument) -> PropertyDocument:
        self._session.add(document)
        await self._session.commit()
        await self._session.refresh(document)
        return document

    async def list_documents(self, property_id: uuid.UUID) -> list[PropertyDocument]:
        stmt = (
            select(PropertyDocument)
            .where(PropertyDocument.property_id == property_id)
            .order_by(PropertyDocument.created_at.desc())
        )
        result = await self._session.execute(stmt)
        return list(result.scalars().all())

    async def add_amenity(self, amenity: PropertyAmenity) -> PropertyAmenity:
        self._session.add(amenity)
        await self._session.commit()
        await self._session.refresh(amenity)
        return amenity

    async def list_amenities(self, property_id: uuid.UUID) -> list[PropertyAmenity]:
        stmt = (
            select(PropertyAmenity)
            .where(PropertyAmenity.property_id == property_id)
            .order_by(PropertyAmenity.name.asc())
        )
        result = await self._session.execute(stmt)
        return list(result.scalars().all())
