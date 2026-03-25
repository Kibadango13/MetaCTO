# Project Rules

## Prompt Logging
Every time you receive a new instruction or prompt, append it to prompts.txt in the project root with a timestamp (ISO 8601) and a brief summary of what you did in response. Create the file if it doesn't exist. Keep this log updated throughout all sessions.

## Architecture

### Backend (FastAPI + Python 3.12)
- **Pattern:** Router → Service → Repository
- **Location:** `backend/app/`
- **Modules:** auth, users, features, comments (each self-contained)
- **Database:** SQLAlchemy 2.0 async + SQLite (swappable to PostgreSQL via config)
- **Auth:** JWT (python-jose + passlib[bcrypt])
- **Tests:** pytest + pytest-asyncio + httpx + factory-boy (80%+ coverage)
- **Linting:** Ruff
- **API Docs:** Auto-generated at `/docs` (Swagger) and `/redoc`

### Frontend (Next.js 14 + TypeScript)
- **Pattern:** Service (Axios) → Hooks (TanStack Query) → Components
- **Location:** `frontend/src/`
- **State:** Redux Toolkit (client) + TanStack Query v5 (server)
- **UI:** MUI 6 + Tailwind CSS
- **Forms:** Formik + Yup
- **Auth:** JWT stored in encrypted cookies (Crypto-JS)
- **Tests:** Jest + React Testing Library + MSW (80%+ coverage)
- **Hooks:** Husky + lint-staged (pre-commit)

### Running the Project
```bash
# Backend
cd backend && source .venv/bin/activate && uvicorn app.main:app --reload

# Frontend
cd frontend && npm run dev

# Tests
cd backend && pytest -v --cov=app --cov-fail-under=80
cd frontend && npm run test:coverage
```
