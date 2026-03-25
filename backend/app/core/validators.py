import re

from app.core.exceptions import BadRequestException

PASSWORD_RULES = [
    (r".{8,}", "Password must be at least 8 characters"),
    (r"[A-Z]", "Password must contain at least one uppercase letter (A-Z)"),
    (r"[a-z]", "Password must contain at least one lowercase letter (a-z)"),
    (r"[0-9]", "Password must contain at least one number (0-9)"),
    (
        r'[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>\/?]',
        "Password must contain at least one special character (!@#$%^&*)",
    ),
]


def validate_password(password: str) -> str:
    """Validate password against security rules. Returns password if valid, raises otherwise."""
    errors = []
    for pattern, message in PASSWORD_RULES:
        if not re.search(pattern, password):
            errors.append(message)

    if errors:
        raise BadRequestException(detail=errors[0] if len(errors) == 1 else "; ".join(errors))

    return password
