"""Integration tests for favourites, messaging, visits, offers, transactions, and notifications."""

from datetime import UTC, datetime, timedelta

from httpx import AsyncClient


async def test_engagement_workflows(client: AsyncClient) -> None:
    buyer_id = (
        await client.post(
            "/api/v1/users",
            json={
                "clerk_user_id": "clerk_buyer_eng",
                "email": "buyereng@example.com",
                "role": "buyer",
            },
        )
    ).json()["id"]

    seller_id = (
        await client.post(
            "/api/v1/users",
            json={
                "clerk_user_id": "clerk_seller_eng",
                "email": "sellereng@example.com",
                "role": "seller",
            },
        )
    ).json()["id"]

    prop_id = (
        await client.post(
            "/api/v1/properties",
            json={
                "seller_id": seller_id,
                "title": "Cedar Ridge Townhouse",
                "description": "Verified townhouse with 360-degree interior tour.",
                "property_type": "townhouse",
                "price": "1750000.00",
                "bedrooms": 4,
                "bathrooms": "3.5",
                "area_sqft": 3100,
                "address_line": "88 Cedar Way",
                "city": "Seattle",
                "state": "WA",
                "country": "USA",
            },
        )
    ).json()["id"]

    # Favourites
    fav_resp = await client.post(
        "/api/v1/favourites",
        json={"user_id": buyer_id, "property_id": prop_id},
    )
    assert fav_resp.status_code == 201
    fav_list = await client.get("/api/v1/favourites", params={"user_id": buyer_id})
    assert fav_list.json()["total"] == 1

    # Conversation & message
    conv_resp = await client.post(
        "/api/v1/conversations",
        json={"property_id": prop_id, "buyer_id": buyer_id, "seller_id": seller_id},
    )
    assert conv_resp.status_code == 201
    conv_id = conv_resp.json()["id"]

    msg_resp = await client.post(
        f"/api/v1/conversations/{conv_id}/messages",
        json={"sender_id": buyer_id, "body": "Is the 3D walkthrough up to date?"},
    )
    assert msg_resp.status_code == 201

    # Visit request
    visit_resp = await client.post(
        "/api/v1/visits",
        json={
            "property_id": prop_id,
            "buyer_id": buyer_id,
            "seller_id": seller_id,
            "visit_type": "virtual_3d_guided",
            "scheduled_at": (datetime.now(UTC) + timedelta(days=2)).isoformat(),
        },
    )
    assert visit_resp.status_code == 201
    visit_id = visit_resp.json()["id"]
    visit_patch = await client.patch(
        f"/api/v1/visits/{visit_id}", json={"status": "confirmed"}
    )
    assert visit_patch.json()["status"] == "confirmed"

    # Offer & transaction
    offer_resp = await client.post(
        "/api/v1/offers",
        json={
            "property_id": prop_id,
            "buyer_id": buyer_id,
            "seller_id": seller_id,
            "amount": "1700000.00",
        },
    )
    assert offer_resp.status_code == 201
    offer_id = offer_resp.json()["id"]

    tx_resp = await client.post(
        "/api/v1/transactions",
        json={
            "property_id": prop_id,
            "offer_id": offer_id,
            "buyer_id": buyer_id,
            "seller_id": seller_id,
            "agreed_amount": "1700000.00",
        },
    )
    assert tx_resp.status_code == 201
    tx_id = tx_resp.json()["id"]

    tx_done = await client.patch(
        f"/api/v1/transactions/{tx_id}", json={"status": "completed"}
    )
    assert tx_done.json()["status"] == "completed"
    assert tx_done.json()["closed_at"] is not None

    # Report & notification
    report_resp = await client.post(
        "/api/v1/reports",
        json={
            "reporter_id": buyer_id,
            "target_type": "property",
            "target_id": prop_id,
            "reason": "Verification question",
        },
    )
    assert report_resp.status_code == 201

    notif_resp = await client.post(
        "/api/v1/notifications",
        json={
            "user_id": buyer_id,
            "notification_type": "offer_accepted",
            "title": "Offer Update",
            "body": "Your offer has progressed to transaction.",
        },
    )
    assert notif_resp.status_code == 201
    notif_read = await client.patch(
        f"/api/v1/notifications/{notif_resp.json()['id']}/read"
    )
    assert notif_read.json()["is_read"] is True
