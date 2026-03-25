import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.features.model import Feature, CategoryEnum, StatusEnum
from app.modules.users.model import User


async def create_feature_via_api(client: AsyncClient, headers: dict, **kwargs) -> dict:
    data = {
        "title": kwargs.get("title", "Test Feature"),
        "description": kwargs.get("description", "A test feature description that is long enough"),
        "category": kwargs.get("category", "general"),
    }
    response = await client.post("/api/features", json=data, headers=headers)
    return response.json()


class TestCreateFeature:
    async def test_create_success(self, client: AsyncClient, auth_headers: dict):
        response = await client.post(
            "/api/features",
            json={
                "title": "Dark Mode",
                "description": "Add dark mode support to the application",
                "category": "ui",
            },
            headers=auth_headers,
        )
        assert response.status_code == 201
        data = response.json()
        assert data["title"] == "Dark Mode"
        assert data["category"] == "ui"
        assert data["status"] == "open"
        assert data["upvotes"] == 0

    async def test_create_unauthorized(self, client: AsyncClient):
        response = await client.post(
            "/api/features",
            json={
                "title": "Dark Mode",
                "description": "Add dark mode support to the application",
            },
        )
        assert response.status_code == 403

    async def test_create_invalid_title(self, client: AsyncClient, auth_headers: dict):
        response = await client.post(
            "/api/features",
            json={"title": "ab", "description": "Too short title"},
            headers=auth_headers,
        )
        assert response.status_code == 422


class TestListFeatures:
    async def test_list_empty(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/features", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["items"] == []
        assert data["total"] == 0

    async def test_list_with_features(self, client: AsyncClient, auth_headers: dict):
        await create_feature_via_api(client, auth_headers, title="Feature One")
        await create_feature_via_api(client, auth_headers, title="Feature Two")

        response = await client.get("/api/features", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 2
        assert len(data["items"]) == 2

    async def test_search_features(self, client: AsyncClient, auth_headers: dict):
        await create_feature_via_api(client, auth_headers, title="Dark Mode")
        await create_feature_via_api(client, auth_headers, title="API Rate Limiting")

        response = await client.get(
            "/api/features?search=dark", headers=auth_headers
        )
        data = response.json()
        assert data["total"] == 1
        assert data["items"][0]["title"] == "Dark Mode"

    async def test_filter_by_category(self, client: AsyncClient, auth_headers: dict):
        await create_feature_via_api(client, auth_headers, title="UI Feature", category="ui")
        await create_feature_via_api(
            client, auth_headers, title="Perf Feature", category="performance"
        )

        response = await client.get(
            "/api/features?category=ui", headers=auth_headers
        )
        data = response.json()
        assert data["total"] == 1
        assert data["items"][0]["category"] == "ui"

    async def test_pagination(self, client: AsyncClient, auth_headers: dict):
        for i in range(15):
            await create_feature_via_api(client, auth_headers, title=f"Feature {i}")

        response = await client.get(
            "/api/features?page=1&limit=10", headers=auth_headers
        )
        data = response.json()
        assert len(data["items"]) == 10
        assert data["total"] == 15
        assert data["pages"] == 2

    async def test_sort_by_newest(self, client: AsyncClient, auth_headers: dict):
        await create_feature_via_api(client, auth_headers, title="First")
        await create_feature_via_api(client, auth_headers, title="Second")

        response = await client.get(
            "/api/features?sort_by=newest", headers=auth_headers
        )
        data = response.json()
        assert data["items"][0]["title"] == "Second"


class TestGetFeature:
    async def test_get_success(self, client: AsyncClient, auth_headers: dict):
        created = await create_feature_via_api(client, auth_headers)
        feature_id = created["id"]

        response = await client.get(
            f"/api/features/{feature_id}", headers=auth_headers
        )
        assert response.status_code == 200
        assert response.json()["id"] == feature_id

    async def test_get_not_found(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/features/999", headers=auth_headers)
        assert response.status_code == 404


class TestUpdateFeature:
    async def test_update_success(self, client: AsyncClient, auth_headers: dict):
        created = await create_feature_via_api(client, auth_headers)
        feature_id = created["id"]

        response = await client.patch(
            f"/api/features/{feature_id}",
            json={"title": "Updated Title"},
            headers=auth_headers,
        )
        assert response.status_code == 200
        assert response.json()["title"] == "Updated Title"

    async def test_update_forbidden(
        self, client: AsyncClient, auth_headers: dict, second_auth_headers: dict
    ):
        created = await create_feature_via_api(client, auth_headers)
        feature_id = created["id"]

        response = await client.patch(
            f"/api/features/{feature_id}",
            json={"title": "Hacked"},
            headers=second_auth_headers,
        )
        assert response.status_code == 403


class TestDeleteFeature:
    async def test_delete_success(self, client: AsyncClient, auth_headers: dict):
        created = await create_feature_via_api(client, auth_headers)
        feature_id = created["id"]

        response = await client.delete(
            f"/api/features/{feature_id}", headers=auth_headers
        )
        assert response.status_code == 204

    async def test_delete_forbidden(
        self, client: AsyncClient, auth_headers: dict, second_auth_headers: dict
    ):
        created = await create_feature_via_api(client, auth_headers)
        feature_id = created["id"]

        response = await client.delete(
            f"/api/features/{feature_id}", headers=second_auth_headers
        )
        assert response.status_code == 403


class TestStats:
    async def test_stats(self, client: AsyncClient, auth_headers: dict):
        await create_feature_via_api(client, auth_headers, category="ui")
        await create_feature_via_api(client, auth_headers, category="ui")
        await create_feature_via_api(client, auth_headers, category="performance")

        response = await client.get("/api/features/stats", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["total_features"] == 3


class TestFeatureResponse:
    async def test_response_includes_vote_fields(self, client: AsyncClient, auth_headers: dict):
        created = await create_feature_via_api(client, auth_headers)
        feature_id = created["id"]

        response = await client.get(f"/api/features/{feature_id}", headers=auth_headers)
        data = response.json()
        assert "upvotes" in data
        assert "downvotes" in data
        assert "score" in data
        assert "user_vote" in data
        assert "attachments" in data
        assert data["upvotes"] == 0
        assert data["downvotes"] == 0
        assert data["user_vote"] is None

    async def test_response_includes_thumbnail(self, client: AsyncClient, auth_headers: dict):
        created = await create_feature_via_api(client, auth_headers)
        data = await client.get(f"/api/features/{created['id']}", headers=auth_headers)
        assert "thumbnail_url" in data.json()

    async def test_filter_mine(self, client: AsyncClient, auth_headers: dict, second_auth_headers: dict):
        await create_feature_via_api(client, auth_headers, title="My Feature")
        await create_feature_via_api(client, second_auth_headers, title="Other Feature")

        response = await client.get("/api/features?mine=true", headers=auth_headers)
        data = response.json()
        assert data["total"] == 1
        assert data["items"][0]["title"] == "My Feature"

    async def test_update_status_forbidden_for_user(
        self, client: AsyncClient, auth_headers: dict
    ):
        created = await create_feature_via_api(client, auth_headers)
        response = await client.patch(
            f"/api/features/{created['id']}",
            json={"status": "in_progress"},
            headers=auth_headers,
        )
        assert response.status_code == 403
