import os
import uuid

import aiofiles
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import require_permission
from app.database import get_db
from app.modules.features.attachment_model import Attachment
from app.modules.users.model import Permissions, User

router = APIRouter(prefix="/api/features", tags=["Attachments"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "..", "uploads")
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
ALLOWED_TYPES = {
    "image/jpeg", "image/png", "image/gif", "image/webp",
    "application/pdf",
    "text/plain", "text/csv",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


@router.post(
    "/{feature_id}/attachments",
    summary="Upload an attachment to a feature",
    description="Upload a file (max 10MB). Allowed: images, PDF, text, Word docs.",
    responses={
        400: {"description": "File too large or invalid type"},
        404: {"description": "Feature not found"},
    },
)
async def upload_attachment(
    feature_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_permission(Permissions.FEATURE_CREATE)),
):
    # Validate file type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type '{file.content_type}' not allowed")

    # Read and validate size
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    # Save file
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    ext = os.path.splitext(file.filename or "file")[1]
    filename = f"{uuid.uuid4()}{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)

    async with aiofiles.open(filepath, "wb") as f:
        await f.write(content)

    # Save to DB
    attachment = Attachment(
        feature_id=feature_id,
        user_id=current_user.id,
        filename=filename,
        original_name=file.filename or "file",
        content_type=file.content_type or "application/octet-stream",
        size=len(content),
        url=f"/api/uploads/{filename}",
    )
    db.add(attachment)
    await db.flush()
    await db.refresh(attachment)

    return {
        "id": attachment.id,
        "filename": attachment.original_name,
        "url": attachment.url,
        "content_type": attachment.content_type,
        "size": attachment.size,
    }


@router.get(
    "/{feature_id}/attachments",
    summary="List attachments for a feature",
)
async def list_attachments(
    feature_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_permission(Permissions.FEATURE_READ)),
):
    from sqlalchemy import select
    result = await db.execute(
        select(Attachment).where(Attachment.feature_id == feature_id)
    )
    attachments = result.scalars().all()
    return [
        {
            "id": a.id,
            "filename": a.original_name,
            "url": a.url,
            "content_type": a.content_type,
            "size": a.size,
        }
        for a in attachments
    ]
