from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.core.rate_limit import limiter
from app.modules.auth.schemas import LoginRequest, RefreshRequest, RegisterRequest, TokenResponse
from app.modules.auth.service import AuthService
from app.modules.users.schemas import UserResponse

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=201,
    summary="Register a new user",
    description="Creates a new user account with the provided email, username, and password.",
    responses={
        400: {"description": "Invalid input data"},
        409: {"description": "Email or username already exists"},
        422: {"description": "Validation error"},
    },
)
@limiter.limit("3/minute")
async def register(request: Request, data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    user = await service.register(
        email=data.email,
        username=data.username,
        password=data.password,
        first_name=data.first_name,
        last_name=data.last_name,
    )
    return user


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Log in a user",
    description="Authenticates a user with email and password, returning access and refresh tokens.",
    responses={
        400: {"description": "Invalid email or password"},
        422: {"description": "Validation error"},
    },
)
@limiter.limit("5/minute")
async def login(request: Request, data: LoginRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    return await service.login(data.email, data.password)


@router.post(
    "/refresh",
    response_model=TokenResponse,
    summary="Refresh access token",
    description="Exchanges a valid refresh token for a new pair of access and refresh tokens.",
    responses={
        400: {"description": "Invalid or expired refresh token"},
        422: {"description": "Validation error"},
    },
)
async def refresh_token(data: RefreshRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    return await service.refresh(data.refresh_token)
