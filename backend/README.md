# Feature Voting System — Backend

FastAPI REST API for the Feature Voting System.

## Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | FastAPI 0.115+ (Python 3.12) |
| ORM | SQLAlchemy 2.0 (async) |
| Database | PostgreSQL 16 (Docker) / SQLite (fallback) |
| Auth | JWT (python-jose + passlib/bcrypt) |
| Validation | Pydantic v2 with field-level docs |
| Docs | Swagger UI (`/docs`) + ReDoc (`/redoc`) |
| Tests | pytest + pytest-asyncio + httpx + factory-boy |
| Coverage | 81.80% (80%+ enforced) |
| Linting | Ruff |
| Real-time | WebSocket for push notifications |

## Architecture

```
Router → Service → Repository pattern

app/
├── __init__.py
├── main.py                    # FastAPI app, middleware, WebSocket, routers
├── config.py                  # pydantic-settings (env-based config)
├── database.py                # Async SQLAlchemy engine + session
│
├── core/                      # Cross-cutting concerns
│   ├── security.py            # JWT create/verify, password hashing
│   ├── dependencies.py        # get_current_user, require_permission()
│   ├── exceptions.py          # Standard error response + handlers
│   ├── validators.py          # Password strength validation
│   └── websocket.py           # WebSocket connection manager
│
├── modules/                   # Feature modules (self-contained)
│   ├── auth/                  # Register, login, refresh
│   │   ├── router.py
│   │   ├── schemas.py
│   │   └── service.py
│   ├── users/                 # User profile CRUD
│   │   ├── model.py           # User + Role enum + RBAC permissions
│   │   ├── repository.py
│   │   ├── schemas.py
│   │   ├── service.py
│   │   └── router.py
│   ├── features/              # Feature requests + voting
│   │   ├── model.py           # Feature + Vote models
│   │   ├── attachment_model.py
│   │   ├── attachment_router.py
│   │   ├── repository.py
│   │   ├── schemas.py
│   │   ├── service.py
│   │   └── router.py
│   └── comments/              # Nested comments with replies
│       ├── model.py
│       ├── repository.py
│       ├── schemas.py
│       ├── service.py
│       └── router.py
│
└── tests/                     # Full test suite
    ├── conftest.py            # Fixtures: async client, test DB, users, auth
    ├── factories.py
    ├── test_auth.py
    ├── test_users.py
    ├── test_features.py
    ├── test_votes.py
    ├── test_comments.py
    ├── test_permissions.py
    └── test_validators.py
```

## Setup (Development)

### Prerequisites
- Python 3.12+
- Docker (for PostgreSQL)

### 1. Start the database
```bash
cd .. && docker compose -f docker-compose.dev.yml up -d
```

### 2. Create virtual environment
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
```

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env if needed (defaults work for local dev)
```

### 4. Run the server
```bash
uvicorn app.main:app --reload --port 8000
```

### 5. View API docs
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Run Tests

```bash
source .venv/bin/activate
pytest -v --cov=app --cov-fail-under=80
```

## API Endpoints (17 total)

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Get JWT tokens |
| POST | /api/auth/refresh | Refresh access token |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users/me | Current user profile |
| PATCH | /api/users/me | Update profile |

### Features
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/features | List with search, filter, sort, pagination |
| POST | /api/features | Create feature request |
| GET | /api/features/{id} | Detail with votes + comments |
| PATCH | /api/features/{id} | Update (author/admin only) |
| DELETE | /api/features/{id} | Delete (author/admin only) |
| POST | /api/features/{id}/vote | Upvote/downvote toggle |
| POST | /api/features/{id}/attachments | Upload file |
| GET | /api/features/{id}/attachments | List attachments |
| GET | /api/features/stats | Dashboard stats |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/features/{id}/comments | List with nested replies |
| POST | /api/features/{id}/comments | Add comment (supports replies) |

### Other
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| WS | /ws | WebSocket for real-time notifications |

## Key Features
- **RBAC** — Role-based permissions (user/admin) with `has_permission()` checks
- **Standard error responses** — trace_id, timestamp, errors array
- **Password validation** — 8+ chars, uppercase, lowercase, number, special char
- **Can't vote on own ideas** — enforced at service layer
- **Nested comments** — parent_id for reply threads
- **File attachments** — upload with type/size validation
- **WebSocket** — broadcasts feature_created, vote_updated, comment_created events
