from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Response
from pydantic import BaseModel, ConfigDict, Field
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from app.db import bookings, rooms, users
from app.deps import get_current_user, require_role
from app.emails import send_booking_cancelled_email
from .routes_images import delete_image
from .utils import parse_object_id

router = APIRouter(prefix="/rooms", tags=["rooms"])

LOCAL_TZ = timezone(timedelta(hours=8))  # Asia/Manila (UTC+8, no DST)
# Only photos stored by this API are allowed, never links to other websites.
IMAGE_URL_PATTERN = r"^https://res\.cloudinary\.com/[a-z0-9_-]+/image/upload/.+\.(jpg|jpeg|png|webp)$"


class RoomIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    roomName: str = Field(min_length=1, max_length=120)
    location: str = Field(min_length=1, max_length=120)
    capacity: int = Field(ge=1, le=1000)
    status: str = Field(default="available", min_length=1, max_length=30)
    imageUrl: str | None = Field(default=None, pattern=IMAGE_URL_PATTERN)


class RoomUpdate(BaseModel):
    """Every field is optional: send only what changed."""

    model_config = ConfigDict(str_strip_whitespace=True)

    roomName: str | None = Field(default=None, min_length=1, max_length=120)
    location: str | None = Field(default=None, min_length=1, max_length=120)
    capacity: int | None = Field(default=None, ge=1, le=1000)
    status: str | None = Field(default=None, min_length=1, max_length=30)
    imageUrl: str | None = Field(default=None, pattern=IMAGE_URL_PATTERN)
    notifyUsers: bool = True


def room_out(doc: dict) -> dict:
    return {
        "roomId": str(doc["_id"]),
        "roomName": doc["roomName"],
        "location": doc["location"],
        "capacity": doc["capacity"],
        "status": doc.get("status", "available"),
        "imageUrl": doc.get("imageUrl"),
    }


NAME_TAKEN = HTTPException(status_code=409, detail="A room with that name already exists.")


def _cutoff_utc() -> datetime:
    now_local = datetime.now(LOCAL_TZ)
    start_of_today_local = now_local.replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    return start_of_today_local.astimezone(timezone.utc)


def _format_schedule(start_dt: datetime, end_dt: datetime) -> str:
    if start_dt.tzinfo is None:
        start_dt = start_dt.replace(tzinfo=timezone.utc)
    if end_dt.tzinfo is None:
        end_dt = end_dt.replace(tzinfo=timezone.utc)
    local_start = start_dt.astimezone(LOCAL_TZ)
    local_end = end_dt.astimezone(LOCAL_TZ)
    return (
        f"{local_start.strftime('%b %d, %Y')} • "
        f"{local_start.strftime('%I:%M %p').lstrip('0')} – "
        f"{local_end.strftime('%I:%M %p').lstrip('0')}"
    )


async def _cancel_room_bookings(
    room_id: str,
    room_name: str,
    reason: str,
    background_tasks: BackgroundTasks,
    notify_users: bool = True,
) -> None:
    """Deletes active/future bookings for this room and optionally emails affected users."""
    booking_filter = {
        "roomId": room_id,
        "endDateTime": {"$gte": _cutoff_utc()},
    }
    affected = await bookings.find(booking_filter).to_list(2000) if notify_users else []
    await bookings.delete_many(booking_filter)

    if not notify_users or not affected:
        return

    email_cache: dict[str, str] = {}
    for b in affected:
        owner_id = b.get("userId")
        if not owner_id:
            continue

        if owner_id not in email_cache:
            try:
                owner_oid = parse_object_id(owner_id, "User")
                owner_doc = await users.find_one({"_id": owner_oid}, {"email": 1})
                email_cache[owner_id] = owner_doc.get("email", "") if owner_doc else ""
            except HTTPException:
                email_cache[owner_id] = ""

        owner_email = email_cache[owner_id]
        if not owner_email:
            continue

        schedule_label = _format_schedule(b["startDateTime"], b["endDateTime"])
        resource_name = f"{room_name} — {b.get('labActivity', 'Booking')}"
        background_tasks.add_task(
            send_booking_cancelled_email,
            user_email=owner_email,
            user_name=b.get("ownerName", "User"),
            resource_name=resource_name,
            schedule_label=schedule_label,
            reason=reason,
        )


@router.get("")
async def list_rooms(_user: dict = Depends(get_current_user)):
    docs = await rooms.find({}).sort("roomName", 1).to_list(500)
    return [room_out(doc) for doc in docs]


@router.post("", status_code=201)
async def create_room(body: RoomIn, _admin: dict = Depends(require_role("admin"))):
    doc = {**body.model_dump(), "createdAt": datetime.now(timezone.utc)}
    try:
        await rooms.insert_one(doc)
    except DuplicateKeyError:
        raise NAME_TAKEN
    return room_out(doc)


@router.patch("/{room_id}")
async def update_room(
    room_id: str,
    body: RoomUpdate,
    background_tasks: BackgroundTasks,
    _admin: dict = Depends(require_role("admin")),
):
    object_id = parse_object_id(room_id, "Room")
    changes = body.model_dump(exclude_unset=True)
    notify_users = changes.pop("notifyUsers", True)
    if not changes:
        raise HTTPException(status_code=422, detail="Nothing to update.")

    old_image_url = None
    if "imageUrl" in changes:
        existing = await rooms.find_one({"_id": object_id})
        if existing is None:
            raise HTTPException(status_code=404, detail="Room not found.")
        old_image_url = existing.get("imageUrl")

    try:
        doc = await rooms.find_one_and_update(
            {"_id": object_id}, {"$set": changes}, return_document=ReturnDocument.AFTER
        )
    except DuplicateKeyError:
        raise NAME_TAKEN
    if doc is None:
        raise HTTPException(status_code=404, detail="Room not found.")

    # Cancel active/future bookings for this room if placed in Maintenance or Unavailable
    new_status = changes.get("status")
    if new_status in {"maintenance", "unavailable"}:
        room_name = doc.get("roomName", "Laboratory Room")
        reason = f"An admin set {room_name} to {new_status}."
        await _cancel_room_bookings(
            room_id, room_name, reason, background_tasks, notify_users=notify_users
        )

    if "imageUrl" in changes and old_image_url and old_image_url != changes["imageUrl"]:
        await delete_image(old_image_url)

    return room_out(doc)


@router.delete("/{room_id}", status_code=204)
async def delete_room(
    room_id: str,
    background_tasks: BackgroundTasks,
    notifyUsers: bool = Query(default=True),
    _admin: dict = Depends(require_role("admin")),
):
    """Deleting a room cancels active/future bookings for it (past bookings remain)."""
    object_id = parse_object_id(room_id, "Room")
    doc = await rooms.find_one_and_delete({"_id": object_id})
    if doc is None:
        raise HTTPException(status_code=404, detail="Room not found.")

    room_name = doc.get("roomName", "Laboratory Room")
    reason = f"An admin removed {room_name} from the laboratory rooms."
    await _cancel_room_bookings(
        room_id, room_name, reason, background_tasks, notify_users=notifyUsers
    )
    await delete_image(doc.get("imageUrl"))
    return Response(status_code=204)