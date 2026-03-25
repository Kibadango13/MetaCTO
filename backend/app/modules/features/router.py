from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.dependencies import get_current_user, require_permission
from app.database import get_db
from app.modules.features.model import CategoryEnum, StatusEnum
from app.modules.features.schemas import (
    FeatureCreate,
    FeatureFilters,
    FeatureListResponse,
    FeatureResponse,
    FeatureUpdate,
    SortBy,
    StatsResponse,
    VoteRequest,
    VoteResponse,
)
from app.modules.features.service import FeatureService
from app.modules.users.model import Permissions, User
from app.core.websocket import ws_manager

limiter = Limiter(key_func=get_remote_address)

router = APIRouter(prefix="/api/features", tags=["Features"])


@router.get(
    "",
    response_model=FeatureListResponse,
    summary="List feature requests",
    description="Returns paginated feature requests with optional search, category/status filters, and sorting.",
    responses={
        401: {"description": "Not authenticated"},
        403: {"description": "Not authorized to list features"},
    },
)
async def list_features(
    search: str | None = Query(None, description="Search in title and description"),
    category: CategoryEnum | None = Query(None, description="Filter by category"),
    status: StatusEnum | None = Query(None, description="Filter by status"),
    sort_by: SortBy = Query("newest", description="Sort order"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(10, ge=1, le=100, description="Items per page"),
    mine: bool = Query(False, description="Filter to only my features"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_permission(Permissions.FEATURE_READ)),
):
    filters = FeatureFilters(
        search=search, category=category, status=status,
        sort_by=sort_by, page=page, limit=limit,
        author_id=current_user.id if mine else None,
    )
    service = FeatureService(db)
    return await service.get_list(filters, current_user.id)


@router.post(
    "",
    response_model=FeatureResponse,
    status_code=201,
    summary="Submit a new feature request",
    description="Creates a new feature request. The authenticated user becomes the author.",
    responses={
        401: {"description": "Not authenticated"},
        403: {"description": "Not authorized to create features"},
        409: {"description": "Duplicate feature request"},
    },
)
async def create_feature(
    data: FeatureCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_permission(Permissions.FEATURE_CREATE)),
):
    service = FeatureService(db)
    result = await service.create(data, current_user)
    await ws_manager.broadcast("feature_created", {"id": result["id"], "title": result["title"], "author": result["author"]["username"]})
    return result


@router.get(
    "/stats",
    response_model=StatsResponse,
    summary="Get aggregate statistics",
    description="Returns total features, votes, comments, and top categories.",
    responses={
        401: {"description": "Not authenticated"},
        403: {"description": "Not authorized to view statistics"},
    },
)
async def get_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_permission(Permissions.FEATURE_READ)),
):
    service = FeatureService(db)
    return await service.get_stats()


@router.get(
    "/{feature_id}",
    response_model=FeatureResponse,
    summary="Get feature detail",
    description="Returns a single feature with vote count, has_voted flag, and comment count.",
    responses={
        401: {"description": "Not authenticated"},
        403: {"description": "Not authorized to view this feature"},
        404: {"description": "Feature not found"},
    },
)
async def get_feature(
    feature_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_permission(Permissions.FEATURE_READ)),
):
    service = FeatureService(db)
    return await service.get_by_id(feature_id, current_user.id)


@router.patch(
    "/{feature_id}",
    response_model=FeatureResponse,
    summary="Update a feature request",
    description="Author can update title, description, category. Admin can also update status.",
    responses={
        401: {"description": "Not authenticated"},
        403: {"description": "Not authorized to update this feature"},
        404: {"description": "Feature not found"},
    },
)
async def update_feature(
    feature_id: int,
    data: FeatureUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = FeatureService(db)
    return await service.update(feature_id, data, current_user)


@router.delete(
    "/{feature_id}",
    status_code=204,
    summary="Delete a feature request",
    description="Author can delete their own feature. Admin can delete any feature.",
    responses={
        401: {"description": "Not authenticated"},
        403: {"description": "Not authorized to delete this feature"},
        404: {"description": "Feature not found"},
    },
)
async def delete_feature(
    feature_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = FeatureService(db)
    await service.delete(feature_id, current_user)


@router.post(
    "/{feature_id}/vote",
    response_model=VoteResponse,
    summary="Toggle vote on a feature",
    description="Send vote_type: 1 for upvote, -1 for downvote. Same vote again removes it.",
    responses={
        401: {"description": "Not authenticated"},
        403: {"description": "Not authorized to vote"},
        404: {"description": "Feature not found"},
    },
)
@limiter.limit("30/minute")
async def toggle_vote(
    request: Request,
    feature_id: int,
    data: VoteRequest | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_permission(Permissions.FEATURE_VOTE)),
):
    vote_type = data.vote_type if data else 1
    service = FeatureService(db)
    result = await service.toggle_vote(feature_id, current_user, vote_type)
    await ws_manager.broadcast("vote_updated", {"feature_id": feature_id})
    return result
