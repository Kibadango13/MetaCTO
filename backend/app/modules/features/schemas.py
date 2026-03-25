from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.modules.features.model import CategoryEnum, StatusEnum

SortBy = Literal["newest", "oldest", "votes"]


class FeatureCreate(BaseModel):
    title: str = Field(
        ...,
        min_length=3,
        max_length=200,
        description="Title of the feature request",
        json_schema_extra={"example": "Dark mode support"},
    )
    description: str = Field(
        ...,
        min_length=10,
        description="Detailed description of the feature request",
        json_schema_extra={
            "example": "Add a dark mode toggle so users can switch between light and dark themes."
        },
    )
    category: CategoryEnum = Field(
        default=CategoryEnum.GENERAL,
        description="Category that best fits this feature request",
        json_schema_extra={"example": "general"},
    )


class FeatureUpdate(BaseModel):
    title: str | None = Field(
        default=None,
        min_length=3,
        max_length=200,
        description="Updated title of the feature request",
        json_schema_extra={"example": "Dark mode support for all pages"},
    )
    description: str | None = Field(
        default=None,
        min_length=10,
        description="Updated description of the feature request",
        json_schema_extra={
            "example": "Add a dark mode toggle in the settings page so users can switch themes."
        },
    )
    category: CategoryEnum | None = Field(
        default=None,
        description="Updated category for the feature request",
        json_schema_extra={"example": "ui"},
    )
    status: StatusEnum | None = Field(
        default=None,
        description="Updated status of the feature request",
        json_schema_extra={"example": "in_progress"},
    )


class AuthorResponse(BaseModel):
    id: int = Field(
        description="Unique identifier of the author",
        json_schema_extra={"example": 1},
    )
    username: str = Field(
        description="Username of the author",
        json_schema_extra={"example": "johndoe"},
    )

    model_config = {"from_attributes": True}


class AttachmentResponse(BaseModel):
    id: int = Field(description="Attachment ID")
    filename: str = Field(description="Original filename", alias="original_name")
    url: str = Field(description="URL to download the attachment")
    content_type: str = Field(description="MIME type")
    size: int = Field(description="File size in bytes")

    model_config = {"from_attributes": True, "populate_by_name": True}


class FeatureResponse(BaseModel):
    id: int = Field(
        description="Unique identifier of the feature request",
        json_schema_extra={"example": 42},
    )
    title: str = Field(
        description="Title of the feature request",
        json_schema_extra={"example": "Dark mode support"},
    )
    description: str = Field(
        description="Detailed description of the feature request",
        json_schema_extra={
            "example": "Add a dark mode toggle so users can switch between light and dark themes."
        },
    )
    category: CategoryEnum = Field(
        description="Category of the feature request",
        json_schema_extra={"example": "general"},
    )
    status: StatusEnum = Field(
        description="Current status of the feature request",
        json_schema_extra={"example": "open"},
    )
    author: AuthorResponse = Field(
        description="Author who created the feature request",
    )
    thumbnail_url: str | None = Field(
        default=None,
        description="URL of the feature thumbnail image",
    )
    upvotes: int = Field(default=0, description="Total upvotes")
    downvotes: int = Field(default=0, description="Total downvotes")
    score: int = Field(default=0, description="Net score (upvotes - downvotes)")
    user_vote: int | None = Field(default=None, description="Current user's vote: 1, -1, or null")
    comment_count: int = Field(default=0, description="Total comments")
    created_at: datetime = Field(
        description="Timestamp when the feature request was created",
        json_schema_extra={"example": "2026-01-15T10:30:00"},
    )
    updated_at: datetime = Field(
        description="Timestamp when the feature request was last updated",
        json_schema_extra={"example": "2026-02-20T14:45:00"},
    )
    attachments: list[AttachmentResponse] = Field(
        default_factory=list,
        description="Files attached to this feature",
    )

    model_config = {"from_attributes": True}


class FeatureListResponse(BaseModel):
    items: list[FeatureResponse] = Field(
        description="List of feature requests for the current page",
    )
    total: int = Field(
        description="Total number of feature requests matching the query",
        json_schema_extra={"example": 48},
    )
    page: int = Field(
        description="Current page number",
        json_schema_extra={"example": 1},
    )
    pages: int = Field(
        description="Total number of pages available",
        json_schema_extra={"example": 5},
    )


class FeatureFilters(BaseModel):
    search: str | None = Field(
        default=None,
        description="Search term to filter features by title or description",
        json_schema_extra={"example": "dark mode"},
    )
    category: CategoryEnum | None = Field(
        default=None,
        description="Filter features by category",
        json_schema_extra={"example": "ui"},
    )
    status: StatusEnum | None = Field(
        default=None,
        description="Filter features by status",
        json_schema_extra={"example": "open"},
    )
    author_id: int | None = Field(default=None, description="Filter by author ID (for 'My Ideas')")
    sort_by: SortBy = Field(
        default="newest",
        description="Sort order for the results: newest, oldest, or votes",
        json_schema_extra={"example": "newest"},
    )
    page: int = Field(
        default=1,
        ge=1,
        description="Page number for pagination",
        json_schema_extra={"example": 1},
    )
    limit: int = Field(
        default=10,
        ge=1,
        le=100,
        description="Number of results per page",
        json_schema_extra={"example": 10},
    )


class VoteRequest(BaseModel):
    vote_type: int = Field(
        default=1,
        description="1 for upvote, -1 for downvote",
        json_schema_extra={"example": 1},
    )


class VoteResponse(BaseModel):
    user_vote: int | None = Field(
        description="Current user's vote: 1 (upvote), -1 (downvote), or null (no vote)",
        json_schema_extra={"example": 1},
    )
    upvotes: int = Field(
        description="Total upvotes",
        json_schema_extra={"example": 12},
    )
    downvotes: int = Field(
        description="Total downvotes",
        json_schema_extra={"example": 3},
    )
    score: int = Field(
        description="Net score (upvotes - downvotes)",
        json_schema_extra={"example": 9},
    )


class StatsResponse(BaseModel):
    total_features: int = Field(
        description="Total number of feature requests in the system",
        json_schema_extra={"example": 124},
    )
    total_votes: int = Field(
        description="Total number of votes across all features",
        json_schema_extra={"example": 587},
    )
    total_comments: int = Field(
        description="Total number of comments across all features",
        json_schema_extra={"example": 203},
    )
    top_categories: list[dict] = Field(
        description="List of categories ranked by number of feature requests",
        json_schema_extra={
            "example": [
                {"category": "ui", "count": 35},
                {"category": "general", "count": 28},
            ]
        },
    )
