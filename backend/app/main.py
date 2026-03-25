import os
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.middleware.base import BaseHTTPMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app.config import settings
from app.core.exceptions import register_exception_handlers
from app.database import Base, engine
from app.modules.auth.router import router as auth_router
from app.modules.comments.router import router as comments_router
from app.modules.features.router import router as features_router
from app.modules.features.attachment_router import router as attachment_router
from app.modules.users.router import router as users_router

# Import all models so they are registered with Base.metadata
from app.modules.users.model import User  # noqa: F401
from app.modules.features.model import Feature, Vote  # noqa: F401
from app.modules.features.attachment_model import Attachment  # noqa: F401
from app.modules.comments.model import Comment  # noqa: F401

from app.core.rate_limit import limiter


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    description="A Feature Voting System API for submitting, discovering, and prioritizing product feature requests.",
    version="1.0.0",
    lifespan=lifespan,
)

# Attach limiter to app state so routers can access it
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

class TraceIDMiddleware(BaseHTTPMiddleware):
    """Adds a unique trace_id to every request/response for debugging."""
    async def dispatch(self, request: Request, call_next):
        trace_id = request.headers.get("X-Trace-ID", str(uuid.uuid4()))
        request.state.trace_id = trace_id
        response = await call_next(request)
        response.headers["X-Trace-ID"] = trace_id
        return response


app.add_middleware(TraceIDMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Trace-ID"],
)

register_exception_handlers(app)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(features_router)
app.include_router(attachment_router)
app.include_router(comments_router)

# Serve uploaded files
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/api/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


@app.get(
    "/api/health",
    tags=["Health"],
    summary="Health check",
    description="Returns the current health status of the API service.",
)
async def health_check():
    return {"status": "healthy"}


# WebSocket for real-time notifications
from app.core.websocket import ws_manager  # noqa: E402


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()  # Keep connection alive
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
