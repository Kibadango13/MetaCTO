---
name: api-designer
description: REST API design best practices following OpenAPI 3.1 standards. Use when creating or modifying any API endpoint, schema, or error response. Covers HTTP semantics, RFC 7807 errors, pagination, versioning, and Swagger documentation.
user-invocable: true
---

# REST API Designer — OpenAPI 3.1 Best Practices

## HTTP Methods — Use Correct Semantics
| Method | Purpose | Idempotent | Safe | Response |
|--------|---------|------------|------|----------|
| GET | Read resource | Yes | Yes | 200 + body |
| POST | Create resource | No | No | 201 + body + Location header |
| PUT | Full replace | Yes | No | 200 + body |
| PATCH | Partial update | No | No | 200 + body |
| DELETE | Remove resource | Yes | No | 204 (no body) |

## URL Design
- **Nouns, not verbs**: `/api/features` not `/api/getFeatures`
- **Plural resources**: `/api/features` not `/api/feature`
- **Nested for relationships**: `/api/features/{id}/comments`
- **Query params for filtering**: `/api/features?status=open&category=ui`
- **No trailing slashes**: `/api/features` not `/api/features/`

## Error Responses — RFC 7807 Problem Details
```json
{
  "type": "https://api.example.com/errors/not-found",
  "title": "Resource Not Found",
  "status": 404,
  "detail": "Feature with id 42 does not exist",
  "instance": "/api/features/42"
}
```

## Status Codes — Use Precisely
| Code | When to Use |
|------|-------------|
| 200 | Successful read/update |
| 201 | Resource created (POST) |
| 204 | Successful delete (no body) |
| 400 | Bad request (malformed JSON, invalid params) |
| 401 | Not authenticated (no/invalid token) |
| 403 | Forbidden (authenticated but no permission) |
| 404 | Resource not found |
| 409 | Conflict (duplicate email, already voted) |
| 422 | Validation error (Pydantic field errors) |
| 429 | Rate limited |
| 500 | Internal server error (never expose details) |

## Pagination — Offset-Based
```json
{
  "items": [...],
  "total": 48,
  "page": 2,
  "pages": 5,
  "limit": 10
}
```
- Default `limit=10`, max `limit=100`
- Return `total` and `pages` for client pagination UI

## Swagger/OpenAPI Documentation
- **Every endpoint**: `summary` (short) + `description` (detailed)
- **Every field**: `Field(description=..., json_schema_extra={"example": ...})`
- **Every error**: `responses={404: {"description": "..."}, ...}`
- **Tags**: Group endpoints logically (Authentication, Features, Comments)
- **Examples**: Realistic, not "string" or 0

## Versioning
- URL prefix: `/api/v1/features` (when needed)
- For now: `/api/features` is fine (version when you have breaking changes)

## Security Headers
- Always validate `Content-Type: application/json`
- Return `X-Content-Type-Options: nosniff`
- CORS: whitelist specific origins only
