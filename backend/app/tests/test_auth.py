import pytest
from httpx import AsyncClient

from app.modules.users.model import User


class TestRegister:
    async def test_register_success(self, client: AsyncClient):
        response = await client.post(
            "/api/auth/register",
            json={
                "email": "new@example.com",
                "username": "newuser",
                "password": "Test@Pass1",
                "first_name": "New",
                "last_name": "User",
            },
        )
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == "new@example.com"
        assert data["username"] == "newuser"
        assert "hashed_password" not in data

    async def test_register_duplicate_email(self, client: AsyncClient, test_user: User):
        response = await client.post(
            "/api/auth/register",
            json={
                "email": "test@example.com",
                "username": "different",
                "password": "Test@Pass1",
            },
        )
        assert response.status_code == 409

    async def test_register_duplicate_username(self, client: AsyncClient, test_user: User):
        response = await client.post(
            "/api/auth/register",
            json={
                "email": "different@example.com",
                "username": "testuser",
                "password": "Test@Pass1",
            },
        )
        assert response.status_code == 409

    async def test_register_invalid_data(self, client: AsyncClient):
        response = await client.post(
            "/api/auth/register",
            json={"email": "x", "username": "ab", "password": "123"},
        )
        assert response.status_code == 422

    async def test_register_weak_password_no_uppercase(self, client: AsyncClient):
        response = await client.post(
            "/api/auth/register",
            json={
                "email": "weak@example.com",
                "username": "weakuser",
                "password": "weak@pass1",
            },
        )
        assert response.status_code == 422

    async def test_register_weak_password_no_special(self, client: AsyncClient):
        response = await client.post(
            "/api/auth/register",
            json={
                "email": "weak@example.com",
                "username": "weakuser",
                "password": "WeakPass1",
            },
        )
        assert response.status_code == 422

    async def test_register_returns_role(self, client: AsyncClient):
        response = await client.post(
            "/api/auth/register",
            json={
                "email": "role@example.com",
                "username": "roleuser",
                "password": "Test@Pass1",
            },
        )
        assert response.status_code == 201
        assert response.json()["role"] == "user"


class TestLogin:
    async def test_login_success(self, client: AsyncClient, test_user: User):
        response = await client.post(
            "/api/auth/login",
            json={"email": "test@example.com", "password": "Test@Pass1"},
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["token_type"] == "bearer"

    async def test_login_wrong_password(self, client: AsyncClient, test_user: User):
        response = await client.post(
            "/api/auth/login",
            json={"email": "test@example.com", "password": "wrongpassword"},
        )
        assert response.status_code == 400

    async def test_login_nonexistent_user(self, client: AsyncClient):
        response = await client.post(
            "/api/auth/login",
            json={"email": "noone@example.com", "password": "Test@Pass1"},
        )
        assert response.status_code == 400


class TestRefresh:
    async def test_refresh_success(self, client: AsyncClient, test_user: User):
        login = await client.post(
            "/api/auth/login",
            json={"email": "test@example.com", "password": "Test@Pass1"},
        )
        refresh_token = login.json()["refresh_token"]

        response = await client.post(
            "/api/auth/refresh",
            json={"refresh_token": refresh_token},
        )
        assert response.status_code == 200
        assert "access_token" in response.json()

    async def test_refresh_invalid_token(self, client: AsyncClient):
        response = await client.post(
            "/api/auth/refresh",
            json={"refresh_token": "invalid-token"},
        )
        assert response.status_code == 400
