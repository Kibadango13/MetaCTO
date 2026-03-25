from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field


class CommentCreate(BaseModel):
    body: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="Content of the comment",
        json_schema_extra={
            "example": "Great idea! This would really improve the user experience."
        },
    )
    parent_id: int | None = Field(
        default=None,
        description="ID of the parent comment for nested replies. Null for top-level comments.",
        json_schema_extra={"example": None},
    )


class CommentAuthorResponse(BaseModel):
    id: int = Field(
        description="Unique identifier of the comment author",
        json_schema_extra={"example": 1},
    )
    username: str = Field(
        description="Username of the comment author",
        json_schema_extra={"example": "janedoe"},
    )

    model_config = {"from_attributes": True}


class CommentResponse(BaseModel):
    id: int = Field(
        description="Unique identifier of the comment",
        json_schema_extra={"example": 7},
    )
    feature_id: int = Field(
        description="ID of the feature request this comment belongs to",
        json_schema_extra={"example": 42},
    )
    parent_id: int | None = Field(
        default=None,
        description="Parent comment ID (null if top-level)",
    )
    body: str = Field(
        description="Content of the comment",
        json_schema_extra={
            "example": "Great idea! This would really improve the user experience."
        },
    )
    user: CommentAuthorResponse = Field(
        description="Author of the comment",
    )
    created_at: datetime = Field(
        description="Timestamp when the comment was created",
        json_schema_extra={"example": "2026-01-20T09:15:00"},
    )
    replies: list[CommentResponse] = Field(
        default_factory=list,
        description="Nested replies to this comment",
    )

    model_config = {"from_attributes": True}


class CommentListResponse(BaseModel):
    items: list[CommentResponse] = Field(
        description="Top-level comments (with nested replies)",
    )
    total: int = Field(
        description="Total number of comments (including replies)",
        json_schema_extra={"example": 12},
    )
    page: int = Field(
        default=1,
        description="Current page number",
        json_schema_extra={"example": 1},
    )
    limit: int = Field(
        default=50,
        description="Number of comments per page",
        json_schema_extra={"example": 50},
    )
    pages: int = Field(
        default=1,
        description="Total number of pages",
        json_schema_extra={"example": 1},
    )
