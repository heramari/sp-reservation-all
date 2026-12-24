#routes_bookings.py

import re
from datetime import datetime, timedelta, timezone
from typing import List, Optional

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.db import bookings, class_schedules, equipment, rooms, users
from app.deps import get_current_user
from app.emails import send_booking_cancelled_email
from .utils import parse_object_id

router = APIRouter(prefix="/bookings", tags=["bookings"])

LOCAL_TZ = timezone(timedelta(hours=8))  # Asia/Manila (UTC+8, no DST)


class ReservedEquipmentIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    equipmentId: str = Field(..., min_length=1)
    equipmentName: str = Field(..., min_length=1)
    quantity: int = Field(..., ge=1)


class BookingItemIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    roomId: str = Field(..., min_length=1)
    roomName: str = Field(..., min_length=1)
    labActivity: str = Field(..., min_length=1)
    startDateTime: datetime
    endDateTime: datetime
    purpose: str = ""
    reservedEquipment: List[ReservedEquipmentIn] = Field(default_factory=list)

    @model_validator(mode="after")
    def validate_times(self):
        if self.endDateTime <= self.startDateTime:
            raise ValueError("End time must be after start time.")
        return self


class BatchBookingCreateIn(BaseModel):
    bookings: List[BookingItemIn] = Field(..., min_length=1)


def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _iso_utc(dt: datetime) -> str:
    return _to_utc(dt).isoformat().replace("+00:00", "Z")


def _parse_clock_minutes(text: str) -> int | None:
    """Converts '9:00 AM' or '13:30' to minutes after midnight."""
    m = re.match(r"^(\d{1,2}):(\d{2})\s*(AM|PM)?$", text.strip(), re.IGNORECASE)
    if not m:
        return None
    hours = int(m.group(1))
    minutes = int(m.group(2))
    period = m.group(3)
    if period:
        hours = (hours % 12) + (12 if period.upper() == "PM" else 0)
    return hours * 60 + minutes


def booking_out(doc: dict) -> dict:
    reserved = doc.get("reservedEquipment", [])
    equipment_summary = (
        ", ".join(f"{eq['equipmentName']} (×{eq['quantity']})" for eq in reserved)
        if reserved
        else "None"
    )
    return {
        "id": str(doc["_id"]),
        "start": _iso_utc(doc["startDateTime"]),
        "end": _iso_utc(doc["endDateTime"]),
        "extendedProps": {
            "userId": doc["userId"],
            "ownerName": doc["ownerName"],
            "roomId": doc["roomId"],
            "room": doc["roomName"],
            "equipment": equipment_summary,
            "equipmentNames": [eq["equipmentName"] for eq in reserved],
            "reservedEquipment": reserved,
            "activity": doc["labActivity"],
            "purpose": doc.get("purpose", ""),
        },
    }


@router.get("")
async def list_bookings(
    userId: Optional[str] = Query(default=None),
    _user: dict = Depends(get_current_user),
):
    """Returns all bookings (or bookings for a specific userId on MyProfile)."""
    if _user.get("approvalStatus") != "approved":
        raise HTTPException(status_code=403, detail="Account not approved.")

    query = {"userId": userId} if userId else {}
    docs = await bookings.find(query).sort("startDateTime", 1).to_list(2000)
    return [booking_out(doc) for doc in docs]


@router.post("")
async def create_bookings(
    body: BatchBookingCreateIn,
    user: dict = Depends(get_current_user),
):
    """Allows shared room usage while validating class schedules and equipment stock."""
    if user.get("approvalStatus") != "approved":
        raise HTTPException(status_code=403, detail="Account not approved.")

    owner_name = (
        f"{user.get('firstName', '')} {user.get('lastName', '')}".strip()
        or user.get("email", "User")
    )
    user_id = str(user["_id"])
    can_bypass_class_schedules = user.get("role", "user") in {"faculty", "admin"}

    batch_equipment_usage: list[tuple[str, datetime, datetime, int]] = []
    docs_to_insert = []

    for item in body.bookings:
        start_dt = _to_utc(item.startDateTime)
        end_dt = _to_utc(item.endDateTime)
        date_label = start_dt.astimezone(LOCAL_TZ).strftime("%b %d, %Y")

        # 1. Verify room exists & is open (multiple users may share the room)
        room_oid = parse_object_id(item.roomId, "Room")
        room_doc = await rooms.find_one({"_id": room_oid})
        if room_doc is None:
            raise HTTPException(status_code=404, detail="Selected room not found.")
        if room_doc.get("status") != "available":
            raise HTTPException(
                status_code=409,
                detail=f"{room_doc['roomName']} is currently {room_doc.get('status')}.",
            )

        # 2. Verify no recurring weekly class schedule blocks this room at this day/time
        #    (applies only to regular users; faculty and admins can book over class schedules)
        if not can_bypass_class_schedules:
            local_start = start_dt.astimezone(LOCAL_TZ)
            local_end = end_dt.astimezone(LOCAL_TZ)
            js_day = (local_start.weekday() + 1) % 7  # 1=Mon .. 6=Sat, 0=Sun
            req_start_min = local_start.hour * 60 + local_start.minute
            req_end_min = local_end.hour * 60 + local_end.minute

            room_classes = await class_schedules.find(
                {"roomId": item.roomId, "daysOfWeek": js_day}
            ).to_list(500)

            for cls in room_classes:
                cls_start = _parse_clock_minutes(cls.get("startTime", ""))
                cls_end = _parse_clock_minutes(cls.get("endTime", ""))
                if cls_start is not None and cls_end is not None:
                    if req_start_min < cls_end and req_end_min > cls_start:
                        raise HTTPException(
                            status_code=409,
                            detail=(
                                f"{room_doc['roomName']} has a scheduled class "
                                f"({cls['className']}, {cls['startTime']} – {cls['endTime']}) "
                                f"on {date_label}."
                            ),
                        )

        # 3. Check each requested equipment's status & available quantity
        for req_eq in item.reservedEquipment:
            eq_oid = parse_object_id(req_eq.equipmentId, "Equipment")
            eq_doc = await equipment.find_one({"_id": eq_oid})
            if eq_doc is None:
                raise HTTPException(
                    status_code=404,
                    detail=f"Equipment '{req_eq.equipmentName}' not found.",
                )
            if eq_doc.get("status") != "available":
                raise HTTPException(
                    status_code=409,
                    detail=f"{eq_doc['equipmentName']} is currently {eq_doc.get('status')}.",
                )

            total_qty = int(eq_doc.get("totalQuantity", 0))

            # Sum quantities already booked in MongoDB that overlap [start_dt, end_dt)
            overlapping_docs = await bookings.find(
                {
                    "startDateTime": {"$lt": end_dt},
                    "endDateTime": {"$gt": start_dt},
                    "reservedEquipment.equipmentId": req_eq.equipmentId,
                }
            ).to_list(500)

            booked_qty = 0
            for ob in overlapping_docs:
                for reserved in ob.get("reservedEquipment", []):
                    if reserved.get("equipmentId") == req_eq.equipmentId:
                        booked_qty += int(reserved.get("quantity", 0))

            # Add any overlapping usage from earlier items in this batch
            for b_eq_id, b_start, b_end, b_qty in batch_equipment_usage:
                if b_eq_id == req_eq.equipmentId and b_start < end_dt and b_end > start_dt:
                    booked_qty += b_qty

            remaining = max(0, total_qty - booked_qty)
            if req_eq.quantity > remaining:
                raise HTTPException(
                    status_code=409,
                    detail=(
                        f"{eq_doc['equipmentName']} is unavailable for this timeslot on "
                        f"{date_label}: {remaining} of {total_qty} unit(s) left."
                    ),
                )

            batch_equipment_usage.append(
                (req_eq.equipmentId, start_dt, end_dt, req_eq.quantity)
            )

        docs_to_insert.append(
            {
                "userId": user_id,
                "ownerName": owner_name,
                "roomId": item.roomId,
                "roomName": room_doc["roomName"],
                "labActivity": item.labActivity,
                "startDateTime": start_dt,
                "endDateTime": end_dt,
                "purpose": item.purpose,
                "reservedEquipment": [eq.model_dump() for eq in item.reservedEquipment],
                "createdAt": datetime.now(timezone.utc),
            }
        )

    result = await bookings.insert_many(docs_to_insert)
    for doc, inserted_id in zip(docs_to_insert, result.inserted_ids):
        doc["_id"] = inserted_id

    return [booking_out(doc) for doc in docs_to_insert]


@router.delete("/{booking_id}")
async def delete_booking(
    booking_id: str,
    background_tasks: BackgroundTasks,
    reason: Optional[str] = Query(default=None),
    sendEmail: bool = Query(default=True),
    user: dict = Depends(get_current_user),
):
    """Deletes a booking if requested by its owner or an admin."""
    object_id = parse_object_id(booking_id, "Booking")
    existing = await bookings.find_one({"_id": object_id})
    if existing is None:
        raise HTTPException(status_code=404, detail="Booking not found.")

    is_admin = user.get("role") == "admin"
    is_owner = existing.get("userId") == str(user["_id"])
    if not is_admin and not is_owner:
        raise HTTPException(
            status_code=403, detail="You can only delete your own bookings."
        )

    # Notify the booking owner only when an admin deletes someone else's booking and opts in
    if is_admin and not is_owner and sendEmail:
        owner_id = existing.get("userId")
        if owner_id:
            try:
                owner_oid = parse_object_id(owner_id, "User")
                owner_doc = await users.find_one({"_id": owner_oid}, {"email": 1})
            except HTTPException:
                owner_doc = None

            if owner_doc and owner_doc.get("email"):
                local_start = _to_utc(existing["startDateTime"]).astimezone(LOCAL_TZ)
                local_end = _to_utc(existing["endDateTime"]).astimezone(LOCAL_TZ)
                schedule_label = (
                    f"{local_start.strftime('%b %d, %Y')} • "
                    f"{local_start.strftime('%I:%M %p').lstrip('0')} – "
                    f"{local_end.strftime('%I:%M %p').lstrip('0')}"
                )
                resource_name = (
                    f"{existing.get('roomName', 'Laboratory Room')} — "
                    f"{existing.get('labActivity', 'Booking')}"
                )
                background_tasks.add_task(
                    send_booking_cancelled_email,
                    user_email=owner_doc["email"],
                    user_name=existing.get("ownerName", "User"),
                    resource_name=resource_name,
                    schedule_label=schedule_label,
                    reason=(reason or "").strip(),
                )

    await bookings.delete_one({"_id": object_id})
    return {"ok": True}