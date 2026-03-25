---
name: fastapi-best-practices
description: FastAPI Python backend best practices. Use when creating or modifying any FastAPI endpoint, model, service, or test. Covers async patterns, Pydantic validation, security, testing, project structure, and Swagger documentation.
user-invocable: true
---

# FastAPI Best Practices

## Project Architecture — Router → Service → Repository
- **Router** (`router.py`): HTTP concerns only — request parsing, response formatting, status codes, Swagger docs
- **Service** (`service.py`): Business logic, validation, orchestration. No HTTP concepts (no Request/Response objects)
- **Repository** (`repository.py`): Pure database queries via SQLAlchemy. No business logic
- **Model** (`model.py`): SQLAlchemy ORM models, one per module
- **Schemas** (`schemas.py`): Pydantic models for request/response validation

## Async Everything
- **Always use `async def`** for endpoints — FastAPI is async-first
- **Use `AsyncSession`** from SQLAlchemy for DB operations
- **Never block the event loop** — use `run_in_executor` for CPU-bound work
- **Use `asyncio.gather()`** for parallel async operations

## Pydantic Validation (v2)
- **Use `Field(...)` for all schema fields** — add description, examples, min/max constraints
- **Use `@field_validator`** for custom validation logic (e.g., password strength)
- **Use `model_config = {"from_attributes": True}`** for ORM → Pydantic conversion
- **Separate schemas for Create, Update, Response** — never reuse input schemas for output
- **All validation errors return 422** with clear field-level messages

## Swagger Documentation
- **Every endpoint needs `summary` and `description`** parameters in the decorator
- **Use `Field(description=..., json_schema_extra={"example": ...})`** for schema docs
- **Use `tags=["GroupName"]`** on routers to organize endpoints
- **Use `response_model`** on every endpoint for auto-documented responses
- **Custom error responses**: use `responses={404: {"description": "Not found"}}` in decorators

## Security Best Practices
- **JWT Auth**: short-lived access tokens (30 min) + long-lived refresh tokens (7 days)
- **Password hashing**: bcrypt via passlib, never store plaintext
- **Password validation**: enforce uppercase, lowercase, number, special char, min 8 chars — on both frontend AND backend
- **RBAC**: Role-based permissions via `has_permission()` checks in dependencies
- **Data isolation**: users can only see/modify their own resources unless admin
- **CORS**: whitelist specific origins, never use `allow_origins=["*"]` in production
- **Rate limiting**: consider `slowapi` for production
- **Input sanitization**: Pydantic handles most, but be careful with raw SQL or shell commands

## Database (SQLAlchemy 2.0 Async)
- **Use `Mapped[type]` annotations** for all columns
- **Relationships with `cascade="all, delete-orphan"`** for proper cleanup
- **UniqueConstraint** for business rules (e.g., one vote per user per feature)
- **Use `selectinload()`** to avoid N+1 queries
- **Indexes on frequently queried columns** (email, username, foreign keys)

## Testing (pytest + httpx)
- **Use `AsyncClient` with `ASGITransport`** — test the full HTTP stack
- **Override `get_db` dependency** with in-memory SQLite for speed
- **Factory fixtures** for test data (UserFactory, FeatureFactory)
- **Test happy path + error cases + edge cases + permissions**
- **80%+ coverage enforced** via pytest-cov

## Error Handling
- **Custom exception classes** (NotFoundException, ForbiddenException, ConflictException)
- **Never expose internal errors** to clients — catch and return safe messages
- **Use HTTP status codes correctly**: 201 created, 204 no content, 400 bad request, 401 unauthorized, 403 forbidden, 404 not found, 409 conflict, 422 validation error

## Performance
- **Pagination on all list endpoints** — never return unbounded results
- **Use `select()` with specific columns** for large tables
- **Database indexes** on filter/sort columns
- **Connection pooling** via SQLAlchemy engine config
