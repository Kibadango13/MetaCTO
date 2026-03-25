---
name: clean-architecture
description: Clean Architecture and domain-driven design principles. Use when creating new modules, refactoring existing code, or making architectural decisions. Covers separation of concerns, dependency inversion, and domain purity.
user-invocable: true
---

# Clean Architecture Principles

## Layer Separation (Inner → Outer)
```
Domain (models, business rules)
  ↓ depends on nothing
Application (services, use cases)
  ↓ depends on domain only
Infrastructure (repositories, external APIs)
  ↓ depends on application + domain
Presentation (routers, controllers, UI)
  ↓ depends on application
```

## Backend — Router → Service → Repository
```
router.py      → HTTP concerns only (request parsing, status codes, Swagger docs)
  ↓ calls
service.py     → Business logic, validation, orchestration
  ↓ calls
repository.py  → Pure database queries (SQLAlchemy)
  ↓ reads/writes
model.py       → ORM models (data structure)
schemas.py     → Pydantic models (validation, serialization)
```

### Rules
- **Router NEVER imports Repository** — always goes through Service
- **Service NEVER imports Router types** (Request, Response, HTTPException) — raise domain exceptions
- **Repository NEVER contains business logic** — just CRUD operations
- **Models are shared** — all layers can import models and schemas

## Frontend — Service → Hooks → Components
```
service.ts         → Raw Axios API calls
  ↓ used by
service.hooks.ts   → TanStack Query hooks (caching, mutations, optimistic updates)
  ↓ used by
Component.tsx      → UI rendering + user interaction
```

### Rules
- **Components NEVER call Axios directly** — always use hooks
- **Hooks NEVER contain UI logic** — just data fetching/mutation
- **Services NEVER import React** — pure TypeScript functions
- **Types live in service.types.ts** — shared by service + hooks + components

## Module Structure (Backend)
Each feature is a self-contained module:
```
modules/features/
├── model.py        → SQLAlchemy models
├── schemas.py      → Pydantic request/response schemas
├── repository.py   → Database queries
├── service.py      → Business logic
└── router.py       → HTTP endpoints
```

Adding a new feature = create a new module folder with these 5 files.

## Dependency Inversion
- Services accept repositories via constructor injection (passed in from router)
- This makes services testable — swap real DB for in-memory in tests
- FastAPI's `Depends()` handles the wiring

## When to Create a New Module
- The feature has its own data model (table)
- The feature has its own API endpoints
- The feature has business rules distinct from existing modules
- Example: `notifications/`, `analytics/`, `teams/`
