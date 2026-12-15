# routes_images.py
import os
import re

import cloudinary
import cloudinary.uploader
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool

from app.deps import require_role

load_dotenv()

router = APIRouter(tags=["images"])

MAX_IMAGE_BYTES = 2 * 1024 * 1024  # 2 MB
UPLOAD_FOLDER = "abtlab"

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True,
)


def detect_image_type(data: bytes) -> str | None:
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return None


def _extract_public_id(image_url: str) -> str | None:
    match = re.search(r"/upload/(?:v\d+/)?(.+?)\.[a-z0-9]+$", image_url, re.IGNORECASE)
    return match.group(1) if match else None


async def delete_image(image_url: str | None) -> None:
    if not image_url or "res.cloudinary.com" not in image_url:
        return

    public_id = _extract_public_id(image_url)
    if not public_id:
        return

    try:
        await run_in_threadpool(cloudinary.uploader.destroy, public_id)
    except Exception:
        pass


@router.post("/images", status_code=201)
async def upload_image(
    file: UploadFile = File(...),
    _admin: dict = Depends(require_role("admin")),
):
    if not os.getenv("CLOUDINARY_CLOUD_NAME"):
        raise HTTPException(status_code=500, detail="Cloudinary is not configured.")

    data = await file.read(MAX_IMAGE_BYTES + 1)
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="The image must be 2 MB or smaller.")

    if detect_image_type(data) is None:
        raise HTTPException(status_code=415, detail="Please upload a JPG, PNG, or WebP image.")

    try:
        result = await run_in_threadpool(
            cloudinary.uploader.upload,
            data,
            folder=UPLOAD_FOLDER,
            resource_type="image",
        )
    except Exception:
        raise HTTPException(status_code=502, detail="Failed to upload image to Cloudinary.")

    return {"imageUrl": result["secure_url"]}