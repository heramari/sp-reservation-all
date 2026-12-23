# app/routes/routes_class_schedules.py
import asyncio
from datetime import datetime, timezone
from typing import List, Optional

import pytesseract
from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, Query, UploadFile
from pydantic import BaseModel, ConfigDict, Field

from app.db import bookings, class_schedules, rooms, users
from app.deps import get_current_user, require_role
from app.emails import send_booking_cancelled_email
from app.services.schedule_ocr import parse_schedule_image_bytes
from .routes_bookings import LOCAL_TZ, _parse_clock_minutes, _to_utc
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


class PreviewConflictsIn(BaseModel):
    roomId: str = Field(..., min_length=1)
    schedules: List[ClassScheduleItemIn] = Field(default_factory=list)


class ScheduleConflictOut(BaseModel):
    bookingId: str
    userId: str
    ownerName: str
    labActivity: str
    startDateTime: str
    endDateTime: str
    conflictingClassName: str
    conflictingTime: str


class SaveSchedulesWithResolutionIn(BaseModel):
    roomId: str = Field(..., min_length=1)
    schedules: List[ClassScheduleItemIn] = Field(default_factory=list)
    cancelBookingIds: List[str] = Field(default_factory=list)
    sendEmail: bool = True


def schedule_out(doc: dict) -> dict:
    return {
        "scheduleId": str(doc["_id"]),
        "roomId": doc["roomId"],
        "className": doc["className"],
        "daysOfWeek": doc.get("daysOfWeek", []),
        "startTime": doc["startTime"],
        "endTime": doc["endTime"],
    }


async def find_schedule_conflicts(
    room_id: str,
    proposed_schedules: List[ClassScheduleItemIn],
) -> List[dict]:
    """Finds current and future regular-user bookings that overlap proposed class blocks."""
    if not proposed_schedules:
        return []

    now_utc = datetime.now(timezone.utc)
    print(f"[CONFLICT DEBUG] room_id={room_id}, now_utc={now_utc.isoformat()}")

    # Only check current and future bookings; past bookings are untouched
    active_bookings = await bookings.find(
        {
            "roomId": room_id,
            "endDateTime": {"$gt": now_utc},
        }
    ).sort("startDateTime", 1).to_list(2000)

    print(f"[CONFLICT DEBUG] active_bookings found: {len(active_bookings)}")

    if not active_bookings:
        return []

    # Skip faculty/admin bookings if they are allowed to bypass class schedules
    user_ids = list({b.get("userId") for b in active_bookings if b.get("userId")})
    user_oids = []
    for uid in user_ids:
        try:
            user_oids.append(parse_object_id(uid, "User"))
        except HTTPException:
            continue

    user_docs = await users.find(
        {"_id": {"$in": user_oids}}, {"role": 1, "email": 1}
    ).to_list(2000)
    role_by_id = {str(u["_id"]): u.get("role", "user") for u in user_docs}

    parsed_blocks = []
    for s in proposed_schedules:
        s_min = _parse_clock_minutes(s.startTime)
        e_min = _parse_clock_minutes(s.endTime)
        if s_min is None or e_min is None or e_min <= s_min:
            continue
        label = f"{s.startTime} – {s.endTime}"
        for day in s.daysOfWeek:
            parsed_blocks.append((day, s_min, e_min, s.className, label))

    conflicts = []
    for b in active_bookings:
        uid = b.get("userId", "")
        if role_by_id.get(uid, "user") in {"faculty", "admin"}:
            continue

        local_start = _to_utc(b["startDateTime"]).astimezone(LOCAL_TZ)
        local_end = _to_utc(b["endDateTime"]).astimezone(LOCAL_TZ)
        js_day = (local_start.weekday() + 1) % 7  # 1=Mon..6=Sat, 0=Sun
        b_start_min = local_start.hour * 60 + local_start.minute
        b_end_min = local_end.hour * 60 + local_end.minute

        for day, c_start, c_end, class_name, time_label in parsed_blocks:
            if day == js_day and b_start_min < c_end and b_end_min > c_start:
                conflicts.append(
                    {
                        "bookingId": str(b["_id"]),
                        "userId": uid,
                        "ownerName": b.get("ownerName", "Unknown User"),
                        "labActivity": b.get("labActivity", "Lab Booking"),
                        "startDateTime": _to_utc(b["startDateTime"])
                            .isoformat()
                            .replace("+00:00", "Z"),
                        "endDateTime": _to_utc(b["endDateTime"])
                            .isoformat()
                            .replace("+00:00", "Z"),
                        "conflictingClassName": class_name,
                        "conflictingTime": time_label,
                    }
                )
                break  # Only list each booking once

    return conflicts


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


@router.post("/preview-conflicts", response_model=List[ScheduleConflictOut])
async def preview_schedule_conflicts(
    body: PreviewConflictsIn,
    _admin: dict = Depends(require_role("admin")),
):
    room_oid = parse_object_id(body.roomId, "Room")
    room_doc = await rooms.find_one({"_id": room_oid})
    if room_doc is None:
        raise HTTPException(status_code=404, detail="Room not found.")

    return await find_schedule_conflicts(body.roomId, body.schedules)


@router.put("/apply")
async def apply_schedules_with_resolution(
    body: SaveSchedulesWithResolutionIn,
    background_tasks: BackgroundTasks,
    _admin: dict = Depends(require_role("admin")),
):
    room_oid = parse_object_id(body.roomId, "Room")
    room_doc = await rooms.find_one({"_id": room_oid})
    if room_doc is None:
        raise HTTPException(status_code=404, detail="Room not found.")

    # 1. Replace class schedules for this room
    await class_schedules.delete_many({"roomId": body.roomId})

    inserted_docs = []
    if body.schedules:
        now = datetime.now(timezone.utc)
        inserted_docs = [
            {
                "roomId": body.roomId,
                "className": item.className,
                "daysOfWeek": sorted(set(item.daysOfWeek)),
                "startTime": item.startTime,
                "endTime": item.endTime,
                "createdAt": now,
            }
            for item in body.schedules
        ]
        result = await class_schedules.insert_many(inserted_docs)
        for doc, inserted_id in zip(inserted_docs, result.inserted_ids):
            doc["_id"] = inserted_id

    # 2. Cancel only confirmed current/future conflicting bookings
    cancelled_count = 0
    if body.cancelBookingIds:
        now_utc = datetime.now(timezone.utc)
        oids = [parse_object_id(bid, "Booking") for bid in body.cancelBookingIds]
        to_cancel = await bookings.find(
            {
                "_id": {"$in": oids},
                "roomId": body.roomId,
                "endDateTime": {"$gt": now_utc},
            }
        ).to_list(2000)

        if to_cancel:
            if body.sendEmail:
                owner_oids = []
                for b in to_cancel:
                    if b.get("userId"):
                        try:
                            owner_oids.append(parse_object_id(b["userId"], "User"))
                        except HTTPException:
                            pass
                owner_docs = await users.find(
                    {"_id": {"$in": owner_oids}}, {"email": 1}
                ).to_list(2000)
                email_by_id = {
                    str(u["_id"]): u.get("email") for u in owner_docs if u.get("email")
                }

                for b in to_cancel:
                    owner_email = email_by_id.get(b.get("userId", ""))
                    if not owner_email:
                        continue
                    local_start = _to_utc(b["startDateTime"]).astimezone(LOCAL_TZ)
                    local_end = _to_utc(b["endDateTime"]).astimezone(LOCAL_TZ)
                    schedule_label = (
                        f"{local_start.strftime('%b %d, %Y')} • "
                        f"{local_start.strftime('%I:%M %p').lstrip('0')} – "
                        f"{local_end.strftime('%I:%M %p').lstrip('0')}"
                    )
                    resource_name = (
                        f"{b.get('roomName', 'Laboratory Room')} — "
                        f"{b.get('labActivity', 'Booking')}"
                    )
                    background_tasks.add_task(
                        send_booking_cancelled_email,
                        user_email=owner_email,
                        user_name=b.get("ownerName", "User"),
                        resource_name=resource_name,
                        schedule_label=schedule_label,
                        reason="Room class schedule was updated by an administrator.",
                    )

            await bookings.delete_many(
                {"_id": {"$in": [b["_id"] for b in to_cancel]}}
            )
            cancelled_count = len(to_cancel)

    return {
        "schedules": [schedule_out(doc) for doc in inserted_docs],
        "cancelledCount": cancelled_count,
    }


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