import pytest
from httpx import AsyncClient

from app.modules.users.model import User, RoleEnum


class TestGetProfile:
    async def test_get_me(self, client: AsyncClient, auth_headers: dict, test_user: User):
        response = await client.get("/api/users/me", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "test@example.com"
        assert data["username"] == "testuser"
        assert data["role"] == "user"

    async def test_profile_does_not_expose_other_user_email(
        self, client: AsyncClient, auth_headers: dict, second_user: User
    ):
        """User can only see their own profile, not other users' emails."""
        response = await client.get("/api/users/me", headers=auth_headers)
        data = response.json()
        # Should be our own email, not the second user's
        assert data["email"] == "test@example.com"
        assert data["email"] != second_user.email

    async def test_get_me_unauthorized(self, client: AsyncClient):
        response = await client.get("/api/users/me")
        assert response.status_code == 403


class TestUpdateProfile:
    async def test_update_me(self, client: AsyncClient, auth_headers: dict):
        response = await client.patch(
            "/api/users/me",
            json={"first_name": "Updated", "last_name": "Name"},
            headers=auth_headers,
        )
        assert response.status_code == 200
        data = response.json()
        assert data["first_name"] == "Updated"
        assert data["last_name"] == "Name"


class TestHealth:
    async def test_health_check(self, client: AsyncClient):
        response = await client.get("/api/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"


class TestSecurity:
    async def test_invalid_token(self, client: AsyncClient):
        response = await client.get(
            "/api/users/me",
            headers={"Authorization": "Bearer invalid-token"},
        )
        assert response.status_code == 401

    async def test_expired_access_with_refresh_type(self, client: AsyncClient, test_user: User):
        """Ensure refresh tokens can't be used as access tokens"""
        login = await client.post(
            "/api/auth/login",
            json={"email": "test@example.com", "password": "Test@Pass1"},
        )
        refresh_token = login.json()["refresh_token"]

        response = await client.get(
            "/api/users/me",
            headers={"Authorization": f"Bearer {refresh_token}"},
        )
        assert response.status_code == 401
