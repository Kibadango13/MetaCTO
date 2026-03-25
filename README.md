# Feature Voting System

A full-stack application for submitting, discovering, and prioritizing product feature requests. Built with **FastAPI** (backend) and **Next.js 14** (frontend).

## Quick Start

### Prerequisites
- Python 3.12+
- Node.js 20+
- Docker (for PostgreSQL)

### 1. Start the database
```bash
docker compose -f docker-compose.dev.yml up -d
```

### 2. Start the backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Start the frontend
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

### 4. Open the app
- **App:** http://localhost:3000
- **API Docs:** http://localhost:8000/docs

### Docker (Production)
```bash
docker compose up --build -d
```

## Tech Stack

### Backend
| Category | Technology |
|----------|-----------|
| Framework | FastAPI 0.115+ (Python 3.12) |
| Database | PostgreSQL 16 + SQLAlchemy 2.0 (async) |
| Auth | JWT + RBAC (role-based permissions) |
| Tests | pytest (66 tests, 81.8% coverage) |
| Real-time | WebSocket |
| Docs | Swagger UI + ReDoc (17 documented endpoints) |

### Frontend
| Category | Technology |
|----------|-----------|
| Framework | Next.js 14 (App Router) + TypeScript |
| State | Redux Toolkit + TanStack Query v5 |
| UI | MUI 6 + Tailwind CSS + TipTap editor |
| Tests | Jest + React Testing Library (16 tests) |
| Real-time | WebSocket with auto-reconnect |

## Features

- **Master-detail layout** — idea list on left, detail/form on right
- **Upvote/downvote** with colored borders (green/red)
- **Rich text editor** — bold, lists, code blocks, links
- **File attachments** — upload with type/size validation
- **Nested comment replies** — Facebook-style threads
- **Real-time notifications** — WebSocket push with "View" button
- **Dashboard** — stats cards, top categories, recent ideas
- **Dynamic URLs** — `?idea=123` for deep linking
- **RBAC** — user/admin roles with permission checks
- **Standard error responses** — trace_id, timestamp, errors array
- **Password strength validation** — enforced on frontend + backend

## Run Tests

```bash
# Backend (66 tests, 81.8% coverage)
cd backend && source .venv/bin/activate
pytest -v --cov=app --cov-fail-under=80

# Frontend (16 tests)
cd frontend
npm test
```

## Project Structure

```
├── backend/                    # FastAPI REST API
│   ├── app/
│   │   ├── core/              # Security, dependencies, exceptions, WebSocket
│   │   ├── modules/           # auth, users, features, comments
│   │   └── tests/             # 66 tests with 81.8% coverage
│   ├── Dockerfile
│   └── README.md              # Backend docs
│
├── frontend/                   # Next.js 14 web app
│   ├── src/
│   │   ├── app/               # App Router pages + layouts
│   │   ├── components/        # MUI components (Form, Feature, Global)
│   │   ├── services/          # API layer (3 files per entity)
│   │   ├── redux/             # Client state
│   │   ├── hooks/             # useUserInformation, useWebSocket
│   │   └── pagesContent/      # Page-specific layouts
│   ├── Dockerfile
│   └── README.md              # Frontend docs
│
├── docker-compose.yml          # Production (all services)
├── docker-compose.dev.yml      # Development (PostgreSQL only)
├── CLAUDE.md                   # AI assistant context
└── prompts.txt                 # Prompt log
```

## API Documentation

All 17 endpoints are fully documented with:
- Summary + description
- Field-level descriptions with examples
- Error response codes (400, 401, 403, 404, 409, 422)
- Standard error format with trace_id

View at: http://localhost:8000/docs
