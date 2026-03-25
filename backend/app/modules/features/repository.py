from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy.sql import Select

from app.modules.features.attachment_model import Attachment
from app.modules.features.model import CategoryEnum, Feature, StatusEnum, Vote
from app.modules.features.schemas import FeatureFilters


class FeatureRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    @staticmethod
    def _apply_filters(query: Select, filters: FeatureFilters) -> Select:
        """Apply the shared WHERE conditions for search, category, status, and author_id."""
        if filters.search:
            query = query.where(
                Feature.title.ilike(f"%{filters.search}%")
                | Feature.description.ilike(f"%{filters.search}%")
            )
        if filters.category:
            query = query.where(Feature.category == filters.category)
        if filters.status:
            query = query.where(Feature.status == filters.status)
        if filters.author_id:
            query = query.where(Feature.author_id == filters.author_id)
        return query

    async def get_list(self, filters: FeatureFilters) -> tuple[list[Feature], int]:
        query = select(Feature).options(
            selectinload(Feature.author),
            selectinload(Feature.votes),
            selectinload(Feature.comments),
            selectinload(Feature.attachments),
        )
        query = self._apply_filters(query, filters)

        # Count total
        count_query = select(func.count(Feature.id))
        count_query = self._apply_filters(count_query, filters)

        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0

        # Sort
        if filters.sort_by == "oldest":
            query = query.order_by(Feature.created_at.asc())
        elif filters.sort_by == "votes":
            # Subquery for vote count ordering
            vote_count_subq = (
                select(Vote.feature_id, func.count(Vote.id).label("cnt"))
                .group_by(Vote.feature_id)
                .subquery()
            )
            query = (
                query.outerjoin(vote_count_subq, Feature.id == vote_count_subq.c.feature_id)
                .order_by(func.coalesce(vote_count_subq.c.cnt, 0).desc())
            )
        else:  # newest
            query = query.order_by(Feature.created_at.desc())

        # Pagination
        offset = (filters.page - 1) * filters.limit
        query = query.offset(offset).limit(filters.limit)

        result = await self.db.execute(query)
        features = list(result.scalars().unique().all())

        return features, total

    async def get_by_id(self, feature_id: int) -> Feature | None:
        result = await self.db.execute(
            select(Feature)
            .options(
                selectinload(Feature.author),
                selectinload(Feature.votes),
                selectinload(Feature.comments),
                selectinload(Feature.attachments),
            )
            .where(Feature.id == feature_id)
        )
        return result.scalar_one_or_none()

    async def create(self, feature: Feature) -> Feature:
        self.db.add(feature)
        await self.db.flush()
        await self.db.refresh(feature, attribute_names=["author", "votes", "comments", "attachments"])
        return feature

    async def update(self, feature: Feature, data: dict) -> Feature:
        for key, value in data.items():
            if value is not None:
                setattr(feature, key, value)
        await self.db.flush()
        await self.db.refresh(feature, attribute_names=["author", "votes", "comments", "attachments"])
        return feature

    async def delete(self, feature: Feature) -> None:
        await self.db.delete(feature)
        await self.db.flush()

    async def get_vote(self, feature_id: int, user_id: int) -> Vote | None:
        result = await self.db.execute(
            select(Vote).where(Vote.feature_id == feature_id, Vote.user_id == user_id)
        )
        return result.scalar_one_or_none()

    async def create_vote(self, feature_id: int, user_id: int, vote_type: int = 1) -> Vote:
        vote = Vote(feature_id=feature_id, user_id=user_id, vote_type=vote_type)
        self.db.add(vote)
        await self.db.flush()
        return vote

    async def delete_vote(self, vote: Vote) -> None:
        await self.db.delete(vote)
        await self.db.flush()

    async def get_vote_counts(self, feature_id: int) -> dict:
        result = await self.db.execute(
            select(
                func.count(case((Vote.vote_type == 1, Vote.id))).label("upvotes"),
                func.count(case((Vote.vote_type == -1, Vote.id))).label("downvotes"),
            ).where(Vote.feature_id == feature_id)
        )
        row = result.one()
        return {"upvotes": row.upvotes, "downvotes": row.downvotes}

    async def get_stats(self) -> dict:
        total_features = await self.db.execute(select(func.count(Feature.id)))
        total_votes = await self.db.execute(select(func.count(Vote.id)))

        # Top categories
        cat_query = (
            select(Feature.category, func.count(Feature.id).label("count"))
            .group_by(Feature.category)
            .order_by(func.count(Feature.id).desc())
            .limit(5)
        )
        cat_result = await self.db.execute(cat_query)

        return {
            "total_features": total_features.scalar() or 0,
            "total_votes": total_votes.scalar() or 0,
            "top_categories": [
                {"category": row[0], "count": row[1]} for row in cat_result.all()
            ],
        }
