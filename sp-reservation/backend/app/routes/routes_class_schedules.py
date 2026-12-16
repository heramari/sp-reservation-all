# app/routes/routes_class_schedules.py
import asyncio
from datetime import datetime, timezone
from typing import List, Optional

import pytesseract
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from pydantic import BaseModel, ConfigDict, Field

from app.db import class_schedules, rooms
from app.deps import get_current_user, require_role
from app.services.schedule_ocr import parse_schedule_image_bytes
from .utils import parse_object_id

router = APIRouter(prefix="/class-schedules", tags=["class-schedules"])


class ClassScheduleItemIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    roomId: str = Field(..., min_length=1)
    className: str = Field(..., min_length=1, max_length=120)
    daysOfWeek: List[int] = Field(..., min_length=1)
    startTime: str = Field(..., min_length=1, max_length=20)
    endTime: str = Field(..., min_length=1, max_length=20)


class ReplaceRoomSchedulesIn(BaseModel):
    schedules: List[ClassScheduleItemIn] = Field(default_factory=list)


def schedule_out(doc: dict) -> dict:
    return {
        "scheduleId": str(doc["_id"]),
        "roomId": doc["roomId"],
        "className": doc["className"],
        "daysOfWeek": doc.get("daysOfWeek", []),
        "startTime": doc["startTime"],
        "endTime": doc["endTime"],
    }


@router.get("")
async def list_class_schedules(
    roomId: Optional[str] = Query(default=None),
    _user: dict = Depends(get_current_user),
):
    query = {"roomId": roomId} if roomId else {}
    docs = await class_schedules.find(query).to_list(2000)
    return [schedule_out(doc) for doc in docs]


@router.post("/parse-image")
async def parse_schedule_image(
    file: UploadFile = File(...),
    _admin: dict = Depends(require_role("admin")),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload an image file (JPG, PNG, WEBP).")

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image is empty.")

    try:
        result = await asyncio.to_thread(parse_schedule_image_bytes, image_bytes)
    except pytesseract.TesseractNotFoundError:
        raise HTTPException(
            status_code=500,
            detail="Tesseract OCR engine is not installed or not found on the server.",
        )
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not read schedule image: {exc}")

    if not result["blocks"]:
        raise HTTPException(
            status_code=422,
            detail="Could not detect a class timetable in that image. Try a clearer crop or add blocks manually.",
        )

    return result


@router.put("/{room_id}")
async def replace_room_class_schedules(
    room_id: str,
    body: ReplaceRoomSchedulesIn,
    _admin: dict = Depends(require_role("admin")),
):
    room_oid = parse_object_id(room_id, "Room")
    room_doc = await rooms.find_one({"_id": room_oid})
    if room_doc is None:
        raise HTTPException(status_code=404, detail="Room not found.")

    await class_schedules.delete_many({"roomId": room_id})

    if not body.schedules:
        return []

    now = datetime.now(timezone.utc)
    docs = [
        {
            "roomId": room_id,
            "className": item.className,
            "daysOfWeek": sorted(set(item.daysOfWeek)),
            "startTime": item.startTime,
            "endTime": item.endTime,
            "createdAt": now,
        }
        for item in body.schedules
    ]
    result = await class_schedules.insert_many(docs)
    for doc, inserted_id in zip(docs, result.inserted_ids):
        doc["_id"] = inserted_id

    return [schedule_out(doc) for doc in docs]