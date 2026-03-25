---
name: code-reviewer
description: Code review checklist for bugs, security vulnerabilities, performance issues, and maintainability. Use when reviewing code changes or before committing.
user-invocable: true
---

# Code Reviewer

## Security Checklist
- [ ] No hardcoded secrets, API keys, or passwords
- [ ] Input validation on all user inputs (Pydantic backend, Yup frontend)
- [ ] SQL injection prevention (SQLAlchemy ORM, never raw SQL with user input)
- [ ] XSS prevention (no dangerouslySetInnerHTML with user content)
- [ ] CSRF protection (JWT in Authorization header, not cookies for API calls)
- [ ] Auth checks on all protected endpoints
- [ ] Data isolation — users can't access other users' private data
- [ ] Password hashed with bcrypt, never stored plaintext
- [ ] JWT tokens have expiration, refresh tokens are rotated

## Bug Prevention
- [ ] Null/undefined checks before accessing nested properties
- [ ] Array bounds checking
- [ ] Race conditions in async operations
- [ ] Error handling — try/catch around external calls
- [ ] Edge cases: empty arrays, zero values, very long strings
- [ ] Database constraints match business rules (UniqueConstraint, FK)

## Performance
- [ ] N+1 query prevention (use selectinload, joinedload)
- [ ] Pagination on all list endpoints
- [ ] No unnecessary re-renders (React.memo, useMemo where needed)
- [ ] Images optimized (next/image)
- [ ] Bundle size — no giant imports (import only what you need)

## Maintainability
- [ ] Functions do one thing (single responsibility)
- [ ] No magic numbers — use named constants
- [ ] Consistent naming (camelCase JS, snake_case Python)
- [ ] Types on all function parameters and returns
- [ ] Error messages are clear and actionable

## FastAPI Specific
- [ ] All endpoints have response_model
- [ ] All endpoints have summary + description
- [ ] All schemas have Field() with descriptions
- [ ] Proper HTTP status codes (201 for create, 204 for delete)
- [ ] Dependencies used for auth, not manual checks in endpoints

## Next.js Specific
- [ ] "use client" only where needed
- [ ] loading.tsx and error.tsx in route groups
- [ ] next/font for font loading
- [ ] No hardcoded colors — use theme
- [ ] Server components for static content
