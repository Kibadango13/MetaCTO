from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import require_permission
from app.database import get_db
from app.modules.users.model import Permissions, User
from app.modules.users.schemas import UserResponse, UserUpdate
from app.modules.users.service import UserService

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current user profile",
    description="Returns the authenticated user's own profile including email and role.",
    responses={
        401: {"description": "Not authenticated"},
        403: {"description": "Not authorized to read user profile"},
    },
)
async def get_current_user_profile(
    current_user: User = Depends(require_permission(Permissions.USER_READ_OWN)),
):
    return current_user


@router.patch(
    "/me",
    response_model=UserResponse,
    summary="Update current user profile",
    description="Users can only update their own first_name and last_name.",
    responses={
        401: {"description": "Not authenticated"},
        403: {"description": "Not authorized to update user profile"},
    },
)
async def update_current_user_profile(
    data: UserUpdate,
    current_user: User = Depends(require_permission(Permissions.USER_UPDATE_OWN)),
    db: AsyncSession = Depends(get_db),
):
    service = UserService(db)
    return await service.update_user(current_user, data)
