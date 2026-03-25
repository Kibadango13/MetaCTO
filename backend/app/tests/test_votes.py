import pytest
from httpx import AsyncClient

from app.modules.users.model import User


async def create_feature(client: AsyncClient, headers: dict) -> int:
    response = await client.post(
        "/api/features",
        json={
            "title": "Vote Test Feature",
            "description": "A feature to test voting functionality",
        },
        headers=headers,
    )
    return response.json()["id"]


class TestToggleVote:
    async def test_upvote_success(
        self, client: AsyncClient, auth_headers: dict, second_auth_headers: dict
    ):
        """Second user upvotes first user's feature."""
        feature_id = await create_feature(client, auth_headers)

        response = await client.post(
            f"/api/features/{feature_id}/vote",
            json={"vote_type": 1},
            headers=second_auth_headers,
        )
        assert response.status_code == 200
        data = response.json()
        assert data["user_vote"] == 1
        assert data["upvotes"] == 1
        assert data["downvotes"] == 0
        assert data["score"] == 1

    async def test_downvote_success(
        self, client: AsyncClient, auth_headers: dict, second_auth_headers: dict
    ):
        feature_id = await create_feature(client, auth_headers)

        response = await client.post(
            f"/api/features/{feature_id}/vote",
            json={"vote_type": -1},
            headers=second_auth_headers,
        )
        assert response.status_code == 200
        data = response.json()
        assert data["user_vote"] == -1
        assert data["downvotes"] == 1

    async def test_unvote(
        self, client: AsyncClient, auth_headers: dict, second_auth_headers: dict
    ):
        feature_id = await create_feature(client, auth_headers)

        # Vote
        await client.post(
            f"/api/features/{feature_id}/vote",
            json={"vote_type": 1},
            headers=second_auth_headers,
        )
        # Same vote again = unvote
        response = await client.post(
            f"/api/features/{feature_id}/vote",
            json={"vote_type": 1},
            headers=second_auth_headers,
        )
        data = response.json()
        assert data["user_vote"] is None
        assert data["upvotes"] == 0

    async def test_switch_vote(
        self, client: AsyncClient, auth_headers: dict, second_auth_headers: dict
    ):
        """Upvote then downvote switches the vote."""
        feature_id = await create_feature(client, auth_headers)

        await client.post(
            f"/api/features/{feature_id}/vote",
            json={"vote_type": 1},
            headers=second_auth_headers,
        )
        response = await client.post(
            f"/api/features/{feature_id}/vote",
            json={"vote_type": -1},
            headers=second_auth_headers,
        )
        data = response.json()
        assert data["user_vote"] == -1
        assert data["upvotes"] == 0
        assert data["downvotes"] == 1

    async def test_cannot_vote_own_idea(self, client: AsyncClient, auth_headers: dict):
        """User cannot vote on their own feature."""
        feature_id = await create_feature(client, auth_headers)

        response = await client.post(
            f"/api/features/{feature_id}/vote",
            json={"vote_type": 1},
            headers=auth_headers,
        )
        assert response.status_code == 403

    async def test_vote_nonexistent_feature(self, client: AsyncClient, auth_headers: dict):
        response = await client.post(
            "/api/features/999/vote",
            json={"vote_type": 1},
            headers=auth_headers,
        )
        assert response.status_code == 404

    async def test_vote_unauthorized(self, client: AsyncClient, auth_headers: dict):
        feature_id = await create_feature(client, auth_headers)
        response = await client.post(f"/api/features/{feature_id}/vote")
        assert response.status_code == 403

    async def test_user_vote_in_feature_detail(
        self, client: AsyncClient, auth_headers: dict, second_auth_headers: dict
    ):
        feature_id = await create_feature(client, auth_headers)

        # Before voting
        response = await client.get(
            f"/api/features/{feature_id}", headers=second_auth_headers
        )
        assert response.json()["user_vote"] is None

        # After voting
        await client.post(
            f"/api/features/{feature_id}/vote",
            json={"vote_type": 1},
            headers=second_auth_headers,
        )
        response = await client.get(
            f"/api/features/{feature_id}", headers=second_auth_headers
        )
        assert response.json()["user_vote"] == 1
        assert response.json()["upvotes"] == 1
