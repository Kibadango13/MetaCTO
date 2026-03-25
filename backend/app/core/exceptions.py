import uuid
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field


# --- Standard Error Response Schema ---

class ErrorDetail(BaseModel):
    """Individual error within the response."""
    field: str | None = Field(None, description="Field that caused the error, if applicable")
    message: str = Field(..., description="Human-readable error message")
    code: str = Field(..., description="Machine-readable error code")


class ErrorResponse(BaseModel):
    """Standard error response returned by all API errors."""
    success: bool = Field(default=False, description="Always false for errors")
    status_code: int = Field(..., description="HTTP status code")
    trace_id: str = Field(..., description="Unique identifier for this request (for debugging)")
    timestamp: str = Field(..., description="ISO 8601 timestamp of when the error occurred")
    message: str = Field(..., description="Summary error message")
    errors: list[ErrorDetail] = Field(default_factory=list, description="Detailed list of errors")


def _build_error_response(
    status_code: int,
    message: str,
    errors: list[dict] | None = None,
    trace_id: str | None = None,
) -> dict:
    """Build a standardized error response dict."""
    return {
        "success": False,
        "status_code": status_code,
        "trace_id": trace_id or str(uuid.uuid4()),
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "message": message,
        "errors": errors or [{"field": None, "message": message, "code": "error"}],
    }


# --- Custom Exception Classes ---

class AppException(HTTPException):
    """Base exception with error code."""
    def __init__(self, status_code: int, message: str, code: str = "error", field: str | None = None):
        self.message = message
        self.code = code
        self.field = field
        super().__init__(status_code=status_code, detail=message)


class NotFoundException(AppException):
    def __init__(self, detail: str = "Resource not found", field: str | None = None):
        super().__init__(status_code=404, message=detail, code="not_found", field=field)


class ForbiddenException(AppException):
    def __init__(self, detail: str = "Not authorized to perform this action", field: str | None = None):
        super().__init__(status_code=403, message=detail, code="forbidden", field=field)


class ConflictException(AppException):
    def __init__(self, detail: str = "Resource already exists", field: str | None = None):
        super().__init__(status_code=409, message=detail, code="conflict", field=field)


class BadRequestException(AppException):
    def __init__(self, detail: str = "Bad request", field: str | None = None):
        super().__init__(status_code=400, message=detail, code="bad_request", field=field)


# --- Exception Handlers (register on app) ---

def register_exception_handlers(app: FastAPI) -> None:
    """Register all custom exception handlers on the FastAPI app."""

    @app.exception_handler(AppException)
    async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
        trace_id = request.headers.get("X-Trace-ID", str(uuid.uuid4()))
        return JSONResponse(
            status_code=exc.status_code,
            content=_build_error_response(
                status_code=exc.status_code,
                message=exc.message,
                errors=[{"field": exc.field, "message": exc.message, "code": exc.code}],
                trace_id=trace_id,
            ),
        )

    @app.exception_handler(HTTPException)
    async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
        trace_id = request.headers.get("X-Trace-ID", str(uuid.uuid4()))
        return JSONResponse(
            status_code=exc.status_code,
            content=_build_error_response(
                status_code=exc.status_code,
                message=str(exc.detail),
                errors=[{"field": None, "message": str(exc.detail), "code": "http_error"}],
                trace_id=trace_id,
            ),
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
        trace_id = request.headers.get("X-Trace-ID", str(uuid.uuid4()))
        errors = []
        for err in exc.errors():
            field_path = " → ".join(str(loc) for loc in err.get("loc", []) if loc != "body")
            errors.append({
                "field": field_path or None,
                "message": err.get("msg", "Validation error"),
                "code": err.get("type", "validation_error"),
            })

        return JSONResponse(
            status_code=422,
            content=_build_error_response(
                status_code=422,
                message=f"Validation failed: {len(errors)} error(s)",
                errors=errors,
                trace_id=trace_id,
            ),
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        trace_id = request.headers.get("X-Trace-ID", str(uuid.uuid4()))
        return JSONResponse(
            status_code=500,
            content=_build_error_response(
                status_code=500,
                message="Internal server error",
                errors=[{"field": None, "message": "An unexpected error occurred", "code": "internal_error"}],
                trace_id=trace_id,
            ),
        )
