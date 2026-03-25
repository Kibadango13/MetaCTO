from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.modules.comments.model import Comment
from app.modules.comments.repository import CommentRepository
from app.modules.comments.schemas import CommentCreate
from app.modules.features.repository import FeatureRepository
from app.modules.users.model import User


class CommentService:
    def __init__(self, db: AsyncSession):
        self.repo = CommentRepository(db)
        self.feature_repo = FeatureRepository(db)

    async def get_comments(
        self, feature_id: int, page: int = 1, limit: int = 50
    ) -> dict:
        feature = await self.feature_repo.get_by_id(feature_id)
        if not feature:
            raise NotFoundException(detail="Feature not found")

        offset = (page - 1) * limit
        comments = await self.repo.get_by_feature(feature_id, limit=limit, offset=offset)
        total = await self.repo.get_count_by_feature(feature_id)
        return {
            "items": comments,
            "total": total,
            "page": page,
            "limit": limit,
            "pages": (total + limit - 1) // limit if total > 0 else 1,
        }

    async def create_comment(
        self, feature_id: int, data: CommentCreate, user: User
    ) -> Comment:
        feature = await self.feature_repo.get_by_id(feature_id)
        if not feature:
            raise NotFoundException(detail="Feature not found")

        comment = Comment(
            feature_id=feature_id,
            user_id=user.id,
            parent_id=data.parent_id,
            body=data.body,
        )
        return await self.repo.create(comment)
