from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.modules.comments.model import Comment


class CommentRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_feature(
        self, feature_id: int, limit: int = 50, offset: int = 0
    ) -> list[Comment]:
        """Get top-level comments (parent_id IS NULL) with nested replies loaded."""
        result = await self.db.execute(
            select(Comment)
            .options(
                selectinload(Comment.user),
                selectinload(Comment.replies).selectinload(Comment.user),
                selectinload(Comment.replies).selectinload(Comment.replies).selectinload(Comment.user),
            )
            .where(Comment.feature_id == feature_id, Comment.parent_id.is_(None))
            .order_by(Comment.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
        return list(result.scalars().all())

    async def create(self, comment: Comment) -> Comment:
        self.db.add(comment)
        await self.db.flush()
        await self.db.refresh(comment, attribute_names=["user", "replies"])
        return comment

    async def get_total_count(self) -> int:
        result = await self.db.execute(select(func.count(Comment.id)))
        return result.scalar() or 0

    async def get_count_by_feature(self, feature_id: int) -> int:
        result = await self.db.execute(
            select(func.count(Comment.id)).where(Comment.feature_id == feature_id)
        )
        return result.scalar() or 0
