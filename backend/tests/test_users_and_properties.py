"""Integration tests for users, profiles, KYC, and property CRUD + filtering + pagination."""

from httpx import AsyncClient


async def test_user_profile_and_kyc_crud(client: AsyncClient) -> None:
    user_resp = await client.post(
        "/api/v1/users",
        json={
            "clerk_user_id": "clerk_seller_001",
            "email": "seller001@example.com",
            "full_name": "Jordan Vance",
            "role": "seller",
            "email_verified": True,
        },
    )
    assert user_resp.status_code == 201
    user_id = user_resp.json()["id"]

    profile_resp = await client.put(
        f"/api/v1/users/{user_id}/profile",
        json={
            "phone_number": "+1-555-0199",
            "city": "Austin",
            "state": "TX",
            "country": "USA",
            "preferred_currency": "USD",
        },
    )
    assert profile_resp.status_code == 200
    assert profile_resp.json()["city"] == "Austin"

    kyc_resp = await client.post(
        "/api/v1/users/kyc",
        json={
            "user_id": user_id,
            "document_type": "passport",
            "document_number_last4": "4821",
            "storage_path": "kyc/seller001/passport.pdf",
        },
    )
    assert kyc_resp.status_code == 201
    assert kyc_resp.json()["status"] == "pending"

    list_kyc = await client.get(f"/api/v1/users/{user_id}/kyc")
    assert list_kyc.status_code == 200
    assert len(list_kyc.json()) == 1


async def test_property_crud_filtering_and_pagination(client: AsyncClient) -> None:
    seller_resp = await client.post(
        "/api/v1/users",
        json={
            "clerk_user_id": "clerk_seller_prop",
            "email": "propseller@example.com",
            "full_name": "Elena Rostova",
            "role": "seller",
        },
    )
    seller_id = seller_resp.json()["id"]

    prop_1 = await client.post(
        "/api/v1/properties",
        json={
            "seller_id": seller_id,
            "title": "Pacific Heights Glass Villa",
            "description": "Sun-drenched glass villa with panoramic bay views.",
            "property_type": "villa",
            "listing_type": "sale",
            "price": "4500000.00",
            "bedrooms": 5,
            "bathrooms": "4.5",
            "area_sqft": 4600,
            "address_line": "2100 Broadway St",
            "city": "San Francisco",
            "state": "CA",
            "country": "USA",
            "has_3d_model": True,
            "has_360_tour": True,
        },
    )
    assert prop_1.status_code == 201
    prop_1_id = prop_1.json()["id"]

    prop_2 = await client.post(
        "/api/v1/properties",
        json={
            "seller_id": seller_id,
            "title": "Downtown Skyline Condo",
            "description": "Modern high-rise condo steps from waterfront parks.",
            "property_type": "condo",
            "listing_type": "sale",
            "price": "950000.00",
            "bedrooms": 2,
            "bathrooms": "2.0",
            "area_sqft": 1350,
            "address_line": "400 Congress Ave",
            "city": "Austin",
            "state": "TX",
            "country": "USA",
            "has_3d_model": False,
        },
    )
    assert prop_2.status_code == 201

    # Filter by city + 3D model + min_price
    filtered = await client.get(
        "/api/v1/properties",
        params={
            "city": "San Francisco",
            "has_3d_model": "true",
            "min_price": "2000000",
            "page": 1,
            "page_size": 10,
        },
    )
    assert filtered.status_code == 200
    body = filtered.json()
    assert body["total"] == 1
    assert body["items"][0]["id"] == prop_1_id

    # Attach media, document, and amenity
    media_resp = await client.post(
        f"/api/v1/properties/{prop_1_id}/media",
        json={
            "media_type": "model_3d_gltf",
            "url": "https://res.cloudinary.com/demo/raw/upload/villa.glb",
            "is_primary": True,
        },
    )
    assert media_resp.status_code == 201

    doc_resp = await client.post(
        f"/api/v1/properties/{prop_1_id}/documents",
        json={
            "document_type": "title_deed",
            "storage_path": "deeds/prop1/deed.pdf",
        },
    )
    assert doc_resp.status_code == 201

    amenity_resp = await client.post(
        f"/api/v1/properties/{prop_1_id}/amenities",
        json={"name": "Infinity Pool", "category": "exterior"},
    )
    assert amenity_resp.status_code == 201

    # Update & delete second property
    patch_resp = await client.patch(
        f"/api/v1/properties/{prop_2.json()['id']}",
        json={"price": "980000.00"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["price"] == "980000.00"

    del_resp = await client.delete(f"/api/v1/properties/{prop_2.json()['id']}")
    assert del_resp.status_code == 204
