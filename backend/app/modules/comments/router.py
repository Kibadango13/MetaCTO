from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import require_permission
from app.database import get_db
from app.modules.comments.schemas import CommentCreate, CommentListResponse, CommentResponse
from app.modules.comments.service import CommentService
from app.modules.users.model import Permissions, User
from app.core.websocket import ws_manager

router = APIRouter(prefix="/api/features", tags=["Comments"])


@router.get(
    "/{feature_id}/comments",
    response_model=CommentListResponse,
    summary="List comments for a feature",
    description="Returns all comments for the specified feature request, ordered by creation date.",
    responses={
        404: {"description": "Feature not found"},
        403: {"description": "Not authorized to read comments"},
    },
)
async def list_comments(
    feature_id: int,
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(50, ge=1, le=100, description="Comments per page"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_permission(Permissions.COMMENT_READ)),
):
    service = CommentService(db)
    return await service.get_comments(feature_id, page=page, limit=limit)


@router.post(
    "/{feature_id}/comments",
    response_model=CommentResponse,
    status_code=201,
    summary="Add a comment to a feature",
    description="Creates a new comment on the specified feature request. The authenticated user becomes the comment author.",
    responses={
        404: {"description": "Feature not found"},
        403: {"description": "Not authorized to create comments"},
    },
)
async def create_comment(
    feature_id: int,
    data: CommentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_permission(Permissions.COMMENT_CREATE)),
):
    service = CommentService(db)
    result = await service.create_comment(feature_id, data, current_user)
    await ws_manager.broadcast("comment_created", {"feature_id": feature_id, "username": current_user.username})
    return result
