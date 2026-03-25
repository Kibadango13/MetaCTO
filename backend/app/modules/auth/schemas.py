import re

from pydantic import BaseModel, Field, field_validator


def _validate_password_strength(v: str) -> str:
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


class LoginRequest(BaseModel):
    email: str = Field(
        ...,
        min_length=5,
        description="Registered email address",
        json_schema_extra={"example": "user@example.com"},
    )
    password: str = Field(
        ...,
        min_length=8,
        description="Account password (8+ chars, uppercase, lowercase, number, special char)",
        json_schema_extra={"example": "MyP@ssw0rd!"},
    )


class RegisterRequest(BaseModel):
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
    def validate_password(cls, v: str) -> str:
        return _validate_password_strength(v)


class TokenResponse(BaseModel):
    access_token: str = Field(..., description="JWT access token (short-lived)")
    refresh_token: str = Field(..., description="JWT refresh token (long-lived)")
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str = Field(..., description="Valid refresh token to exchange for new tokens")
