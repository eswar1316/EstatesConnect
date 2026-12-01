"""Health endpoint smoke tests."""

from httpx import AsyncClient


async def test_health_endpoint_returns_ok(client: AsyncClient) -> None:
    response = await client.get("/api/v1/health")
    assert response.status_code == 200
    body = response.json()
    assert body["service"] == "EstatesConnect"
    assert body["status"] in {"ok", "degraded"}
