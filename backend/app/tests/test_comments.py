import pytest
from httpx import AsyncClient

from app.modules.users.model import User


async def create_feature(client: AsyncClient, headers: dict) -> int:
    response = await client.post(
        "/api/features",
        json={
            "title": "Comment Test Feature",
            "description": "A feature to test comments functionality",
        },
        headers=headers,
    )
    return response.json()["id"]


class TestCreateComment:
    async def test_create_success(self, client: AsyncClient, auth_headers: dict):
        feature_id = await create_feature(client, auth_headers)

        response = await client.post(
            f"/api/features/{feature_id}/comments",
            json={"body": "Great feature idea!"},
            headers=auth_headers,
        )
        assert response.status_code == 201
        data = response.json()
        assert data["body"] == "Great feature idea!"
        assert data["feature_id"] == feature_id

    async def test_create_unauthorized(self, client: AsyncClient, auth_headers: dict):
        feature_id = await create_feature(client, auth_headers)

        response = await client.post(
            f"/api/features/{feature_id}/comments",
            json={"body": "Unauthorized comment"},
        )
        assert response.status_code == 403

    async def test_create_on_nonexistent_feature(
        self, client: AsyncClient, auth_headers: dict
    ):
        response = await client.post(
            "/api/features/999/comments",
            json={"body": "Comment on nothing"},
            headers=auth_headers,
        )
        assert response.status_code == 404

    async def test_create_empty_body(self, client: AsyncClient, auth_headers: dict):
        feature_id = await create_feature(client, auth_headers)

        response = await client.post(
            f"/api/features/{feature_id}/comments",
            json={"body": ""},
            headers=auth_headers,
        )
        assert response.status_code == 422


class TestListComments:
    async def test_list_success(self, client: AsyncClient, auth_headers: dict):
        feature_id = await create_feature(client, auth_headers)

        await client.post(
            f"/api/features/{feature_id}/comments",
            json={"body": "First comment"},
            headers=auth_headers,
        )
        await client.post(
            f"/api/features/{feature_id}/comments",
            json={"body": "Second comment"},
            headers=auth_headers,
        )

        response = await client.get(f"/api/features/{feature_id}/comments", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 2
        assert len(data["items"]) == 2

    async def test_list_nonexistent_feature(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/features/999/comments", headers=auth_headers)
        assert response.status_code == 404

    async def test_comment_count_in_feature(
        self, client: AsyncClient, auth_headers: dict
    ):
        feature_id = await create_feature(client, auth_headers)

        await client.post(
            f"/api/features/{feature_id}/comments",
            json={"body": "A comment"},
            headers=auth_headers,
        )

        response = await client.get(
            f"/api/features/{feature_id}", headers=auth_headers
        )
        assert response.json()["comment_count"] == 1
