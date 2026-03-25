import enum
from datetime import datetime, timezone

from sqlalchemy import DateTime, Enum, ForeignKey, Index, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class CategoryEnum(str, enum.Enum):
    GENERAL = "general"
    UI = "ui"
    PERFORMANCE = "performance"
    INTEGRATION = "integration"
    SECURITY = "security"
    OTHER = "other"


class StatusEnum(str, enum.Enum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class Feature(Base):
    __tablename__ = "features"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(
        Enum(CategoryEnum), default=CategoryEnum.GENERAL, nullable=False
    )
    status: Mapped[str] = mapped_column(
        Enum(StatusEnum), default=StatusEnum.OPEN, nullable=False
    )
    thumbnail_url: Mapped[str | None] = mapped_column(String(500), nullable=True, default=None)
    author_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    author = relationship("User", back_populates="features")
    votes = relationship("Vote", back_populates="feature", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="feature", cascade="all, delete-orphan")
    attachments = relationship("Attachment", back_populates="feature", cascade="all, delete-orphan")


class Vote(Base):
    __tablename__ = "votes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    feature_id: Mapped[int] = mapped_column(Integer, ForeignKey("features.id"), nullable=False)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    vote_type: Mapped[int] = mapped_column(Integer, default=1, nullable=False)  # 1=upvote, -1=downvote
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    feature = relationship("Feature", back_populates="votes")
    user = relationship("User", back_populates="votes")

    __table_args__ = (
        UniqueConstraint("feature_id", "user_id", name="uq_vote_per_user"),
        Index("ix_vote_feature_type", "feature_id", "vote_type"),
    )
