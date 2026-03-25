from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from app.modules.users.model import RoleEnum


class UserCreate(BaseModel):
    email: str = Field(
        ...,
        min_length=5,
        max_length=255,
        description="Valid email address",
        json_schema_extra={"example": "user@example.com"},
    )
    username: str = Field(
        ...,
        min_length=3,
        max_length=100,
        pattern=r"^[a-zA-Z0-9_]+$",
        description="Letters, numbers, and underscores only",
        json_schema_extra={"example": "john_doe"},
    )
    password: str = Field(
        ...,
        min_length=8,
        max_length=128,
        description=(
            "Must contain: 8+ characters, one uppercase (A-Z), "
            "one lowercase (a-z), one number (0-9), one special character (!@#$%^&*)"
        ),
        json_schema_extra={"example": "MyP@ssw0rd!"},
    )
    first_name: str = Field(default="", max_length=100)
    last_name: str = Field(default="", max_length=100)

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        import re

        errors = []
        if not re.search(r"[A-Z]", v):
            errors.append("one uppercase letter (A-Z)")
        if not re.search(r"[a-z]", v):
            errors.append("one lowercase letter (a-z)")
        if not re.search(r"[0-9]", v):
            errors.append("one number (0-9)")
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>\/?]', v):
            errors.append("one special character (!@#$%^&*)")
        if errors:
            raise ValueError(f"Password must contain: {', '.join(errors)}")
        return v


class UserResponse(BaseModel):
    """Public user profile. Sensitive fields (email) only visible to the user themselves."""

    id: int
    email: str
    username: str
    first_name: str
    last_name: str
    role: RoleEnum
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class UserPublicResponse(BaseModel):
    """Minimal public info — shown to other users (no email, no role details)."""

    id: int
    username: str
    first_name: str
    last_name: str

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
