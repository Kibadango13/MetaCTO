import enum
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Enum, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class RoleEnum(str, enum.Enum):
    USER = "user"
    ADMIN = "admin"


class Permissions:
    """Central registry of every permission string used in the app."""

    FEATURE_CREATE = "feature:create"
    FEATURE_READ = "feature:read"
    FEATURE_UPDATE_OWN = "feature:update_own"
    FEATURE_DELETE_OWN = "feature:delete_own"
    FEATURE_UPDATE_ANY = "feature:update_any"
    FEATURE_DELETE_ANY = "feature:delete_any"
    FEATURE_VOTE = "feature:vote"
    FEATURE_UPDATE_STATUS = "feature:update_status"

    COMMENT_CREATE = "comment:create"
    COMMENT_READ = "comment:read"
    COMMENT_DELETE_ANY = "comment:delete_any"

    USER_READ_OWN = "user:read_own"
    USER_UPDATE_OWN = "user:update_own"
    USER_READ_ANY = "user:read_any"
    USER_UPDATE_ANY = "user:update_any"
    USER_DEACTIVATE = "user:deactivate"


# Permissions each role has — simple lookup, easy to extend
ROLE_PERMISSIONS: dict[RoleEnum, set[str]] = {
    RoleEnum.USER: {
        Permissions.FEATURE_CREATE,
        Permissions.FEATURE_READ,
        Permissions.FEATURE_UPDATE_OWN,
        Permissions.FEATURE_DELETE_OWN,
        Permissions.FEATURE_VOTE,
        Permissions.COMMENT_CREATE,
        Permissions.COMMENT_READ,
        Permissions.USER_READ_OWN,
        Permissions.USER_UPDATE_OWN,
    },
    RoleEnum.ADMIN: {
        Permissions.FEATURE_CREATE,
        Permissions.FEATURE_READ,
        Permissions.FEATURE_UPDATE_ANY,
        Permissions.FEATURE_DELETE_ANY,
        Permissions.FEATURE_UPDATE_OWN,
        Permissions.FEATURE_DELETE_OWN,
        Permissions.FEATURE_VOTE,
        Permissions.FEATURE_UPDATE_STATUS,
        Permissions.COMMENT_CREATE,
        Permissions.COMMENT_READ,
        Permissions.COMMENT_DELETE_ANY,
        Permissions.USER_READ_ANY,
        Permissions.USER_UPDATE_ANY,
        Permissions.USER_DEACTIVATE,
    },
}


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    username: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    first_name: Mapped[str] = mapped_column(String(100), default="")
    last_name: Mapped[str] = mapped_column(String(100), default="")
    role: Mapped[str] = mapped_column(
        Enum(RoleEnum), default=RoleEnum.USER, nullable=False
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    features = relationship("Feature", back_populates="author", cascade="all, delete-orphan")
    votes = relationship("Vote", back_populates="user", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="user", cascade="all, delete-orphan")

    def has_permission(self, permission: str) -> bool:
        """Check if user's role grants the given permission."""
        role_perms = ROLE_PERMISSIONS.get(RoleEnum(self.role), set())
        return permission in role_perms

    def has_any_permission(self, *permissions: str) -> bool:
        """Check if user's role grants any of the given permissions."""
        role_perms = ROLE_PERMISSIONS.get(RoleEnum(self.role), set())
        return bool(role_perms & set(permissions))
