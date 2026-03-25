import math

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenException, NotFoundException
from app.modules.comments.repository import CommentRepository
from app.modules.features.model import Feature
from app.modules.features.repository import FeatureRepository
from app.modules.features.schemas import FeatureCreate, FeatureFilters, FeatureUpdate
from app.modules.users.model import Permissions, User


class FeatureService:
    def __init__(self, db: AsyncSession):
        self.repo = FeatureRepository(db)
        self.comment_repo = CommentRepository(db)

    async def get_list(self, filters: FeatureFilters, current_user_id: int | None = None) -> dict:
        features, total = await self.repo.get_list(filters)

        pages = math.ceil(total / filters.limit) if total > 0 else 1

        items = []
        for feature in features:
            items.append(self._to_response(feature, current_user_id))

        return {
            "items": items,
            "total": total,
            "page": filters.page,
            "pages": pages,
        }

    async def get_by_id(self, feature_id: int, current_user_id: int | None = None) -> dict:
        feature = await self.repo.get_by_id(feature_id)
        if not feature:
            raise NotFoundException(detail="Feature not found")
        return self._to_response(feature, current_user_id)

    async def create(self, data: FeatureCreate, author: User) -> dict:
        feature = Feature(
            title=data.title,
            description=data.description,
            category=data.category,
            author_id=author.id,
        )
        feature = await self.repo.create(feature)
        return self._to_response(feature, author.id)

    async def _get_feature_with_auth(
        self,
        feature_id: int,
        current_user: User,
        any_permission: str,
        deny_message: str,
    ) -> Feature:
        """Fetch a feature and verify that the user owns it or has the given permission."""
        feature = await self.repo.get_by_id(feature_id)
        if not feature:
            raise NotFoundException(detail="Feature not found")

        is_owner = feature.author_id == current_user.id
        if not is_owner and not current_user.has_permission(any_permission):
            raise ForbiddenException(detail=deny_message)

        return feature

    async def update(
        self, feature_id: int, data: FeatureUpdate, current_user: User
    ) -> dict:
        feature = await self._get_feature_with_auth(
            feature_id,
            current_user,
            Permissions.FEATURE_UPDATE_ANY,
            "You can only edit your own features",
        )

        # Only admins can change status
        update_data = data.model_dump(exclude_unset=True)
        if "status" in update_data and not current_user.has_permission(Permissions.FEATURE_UPDATE_STATUS):
            raise ForbiddenException(detail="Only admins can change feature status")

        feature = await self.repo.update(feature, update_data)
        return self._to_response(feature, current_user.id)

    async def delete(self, feature_id: int, current_user: User) -> None:
        feature = await self._get_feature_with_auth(
            feature_id,
            current_user,
            Permissions.FEATURE_DELETE_ANY,
            "You can only delete your own features",
        )
        await self.repo.delete(feature)

    async def toggle_vote(self, feature_id: int, user: User, vote_type: int = 1) -> dict:
        feature = await self.repo.get_by_id(feature_id)
        if not feature:
            raise NotFoundException(detail="Feature not found")

        if feature.author_id == user.id:
            raise ForbiddenException(detail="You cannot vote on your own idea")

        existing_vote = await self.repo.get_vote(feature_id, user.id)

        if existing_vote:
            if existing_vote.vote_type == vote_type:
                # Same vote type — remove it (toggle off)
                await self.repo.delete_vote(existing_vote)
                user_vote = None
            else:
                # Different vote type — switch it
                existing_vote.vote_type = vote_type
                await self.repo.db.flush()
                user_vote = vote_type
        else:
            await self.repo.create_vote(feature_id, user.id, vote_type)
            user_vote = vote_type

        votes = await self.repo.get_vote_counts(feature_id)
        return {
            "user_vote": user_vote,
            "upvotes": votes["upvotes"],
            "downvotes": votes["downvotes"],
            "score": votes["upvotes"] - votes["downvotes"],
        }

    async def get_stats(self) -> dict:
        stats = await self.repo.get_stats()
        total_comments = await self.comment_repo.get_total_count()
        stats["total_comments"] = total_comments
        return stats

    def _to_response(self, feature: Feature, current_user_id: int | None = None) -> dict:
        votes = feature.votes or []
        upvotes = 0
        downvotes = 0
        user_vote = None

        for v in votes:
            if v.vote_type == 1:
                upvotes += 1
            elif v.vote_type == -1:
                downvotes += 1
            if current_user_id and v.user_id == current_user_id:
                user_vote = v.vote_type

        return {
            "id": feature.id,
            "title": feature.title,
            "description": feature.description,
            "category": feature.category,
            "status": feature.status,
            "thumbnail_url": feature.thumbnail_url,
            "author": {
                "id": feature.author.id,
                "username": feature.author.username,
            },
            "upvotes": upvotes,
            "downvotes": downvotes,
            "score": upvotes - downvotes,
            "user_vote": user_vote,
            "comment_count": len(feature.comments) if feature.comments else 0,
            "created_at": feature.created_at,
            "updated_at": feature.updated_at,
            "attachments": [
                {
                    "id": a.id,
                    "original_name": a.original_name,
                    "url": a.url,
                    "content_type": a.content_type,
                    "size": a.size,
                }
                for a in (feature.attachments if hasattr(feature, "attachments") and feature.attachments else [])
            ],
        }
