from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import BadRequestException
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    verify_password,
)
from app.modules.users.model import User
from app.modules.users.repository import UserRepository
from app.modules.users.schemas import UserCreate
from app.modules.users.service import UserService


class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.user_repo = UserRepository(db)
        self.user_service = UserService(db)

    async def register(self, email: str, username: str, password: str, **kwargs) -> User:
        user_data = UserCreate(
            email=email,
            username=username,
            password=password,
            first_name=kwargs.get("first_name", ""),
            last_name=kwargs.get("last_name", ""),
        )
        return await self.user_service.create_user(user_data)

    async def login(self, email: str, password: str) -> dict:
        user = await self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            raise BadRequestException(detail="Invalid email or password")

        if not user.is_active:
            raise BadRequestException(detail="Account is inactive")

        tokens = self._create_tokens(user)
        return tokens

    async def refresh(self, refresh_token: str) -> dict:
        payload = decode_token(refresh_token)
        if payload is None or payload.get("type") != "refresh":
            raise BadRequestException(detail="Invalid refresh token")

        user_id = payload.get("sub")
        user = await self.user_repo.get_by_id(int(user_id))

        if not user or not user.is_active:
            raise BadRequestException(detail="Invalid refresh token")

        return self._create_tokens(user)

    def _create_tokens(self, user: User) -> dict:
        token_data = {
            "sub": str(user.id),
            "email": user.email,
            "username": user.username,
            "role": user.role,
        }
        return {
            "access_token": create_access_token(token_data),
            "refresh_token": create_refresh_token(token_data),
            "token_type": "bearer",
        }
