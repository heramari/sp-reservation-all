from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Response
from pydantic import BaseModel, ConfigDict, Field
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from app.db import bookings, equipment, users
from app.deps import get_current_user, require_role
from app.emails import send_equipment_removed_email
from app.routes.routes_images import delete_image
from app.routes.utils import parse_object_id

router = APIRouter(prefix="/equipment", tags=["equipment"])

LOCAL_TZ = timezone(timedelta(hours=8))  # Asia/Manila (UTC+8, no DST)
IMAGE_URL_PATTERN = r"^https://res\.cloudinary\.com/[a-z0-9_-]+/image/upload/.+\.(jpg|jpeg|png|webp)$"


class EquipmentIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    equipmentName: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=1000)
    location: str = Field(min_length=1, max_length=120)
    totalQuantity: int = Field(ge=1, le=10000)
    status: str = Field(default="available", min_length=1, max_length=30)
    imageUrl: str | None = Field(default=None, pattern=IMAGE_URL_PATTERN)


class EquipmentUpdate(BaseModel):
    """Every field is optional: send only what changed."""

    model_config = ConfigDict(str_strip_whitespace=True)

    equipmentName: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=1000)
    location: str | None = Field(default=None, min_length=1, max_length=120)
    totalQuantity: int | None = Field(default=None, ge=1, le=10000)
    status: str | None = Field(default=None, min_length=1, max_length=30)
    imageUrl: str | None = Field(default=None, pattern=IMAGE_URL_PATTERN)
    notifyUsers: bool = True


def equipment_out(doc: dict) -> dict:
    return {
        "equipmentId": str(doc["_id"]),
        "equipmentName": doc["equipmentName"],
        "description": doc.get("description", ""),
        "location": doc["location"],
        "totalQuantity": doc["totalQuantity"],
        "status": doc.get("status", "available"),
        "imageUrl": doc.get("imageUrl"),
    }


NAME_TAKEN = HTTPException(status_code=409, detail="Equipment with that name already exists.")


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


async def _remove_equipment_from_bookings(
    equipment_id: str,
    equipment_name: str,
    reason: str,
    background_tasks: BackgroundTasks,
    notify_users: bool = True,
) -> None:
    """Pulls the equipment from active/future bookings and optionally emails affected users."""
    match_filter = {
        "endDateTime": {"$gte": _cutoff_utc()},
        "$or": [
            {"reservedEquipment.equipmentId": equipment_id},
            {"reservedEquipment.equipmentName": equipment_name},
        ],
    }
    affected = await bookings.find(match_filter).to_list(2000) if notify_users else []

    await bookings.update_many(
        match_filter,
        {
            "$pull": {
                "reservedEquipment": {
                    "$or": [
                        {"equipmentId": equipment_id},
                        {"equipmentName": equipment_name},
                    ]
                }
            }
        },
    )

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
        background_tasks.add_task(
            send_equipment_removed_email,
            user_email=owner_email,
            user_name=b.get("ownerName", "User"),
            equipment_name=equipment_name,
            room_name=b.get("roomName", "Laboratory Room"),
            activity_name=b.get("labActivity", "Booking"),
            schedule_label=schedule_label,
            reason=reason,
        )


@router.get("")
async def list_equipment(_user: dict = Depends(get_current_user)):
    docs = await equipment.find({}).sort("equipmentName", 1).to_list(1000)
    return [equipment_out(doc) for doc in docs]


@router.post("", status_code=201)
async def create_equipment(body: EquipmentIn, _admin: dict = Depends(require_role("admin"))):
    doc = {**body.model_dump(), "createdAt": datetime.now(timezone.utc)}
    try:
        await equipment.insert_one(doc)
    except DuplicateKeyError:
        raise NAME_TAKEN
    return equipment_out(doc)


@router.patch("/{equipment_id}")
async def update_equipment(
    equipment_id: str,
    body: EquipmentUpdate,
    background_tasks: BackgroundTasks,
    _admin: dict = Depends(require_role("admin")),
):
    object_id = parse_object_id(equipment_id, "Equipment")
    changes = body.model_dump(exclude_unset=True)
    notify_users = changes.pop("notifyUsers", True)
    if not changes:
        raise HTTPException(status_code=422, detail="Nothing to update.")

    old_image_url = None
    if "imageUrl" in changes:
        existing = await equipment.find_one({"_id": object_id})
        if existing is None:
            raise HTTPException(status_code=404, detail="Equipment not found.")
        old_image_url = existing.get("imageUrl")

    try:
        doc = await equipment.find_one_and_update(
            {"_id": object_id}, {"$set": changes}, return_document=ReturnDocument.AFTER
        )
    except DuplicateKeyError:
        raise NAME_TAKEN
    if doc is None:
        raise HTTPException(status_code=404, detail="Equipment not found.")

    # Remove this equipment from active/future bookings while keeping room bookings intact
    new_status = changes.get("status")
    if new_status in {"maintenance", "unavailable"}:
        eq_name = doc.get("equipmentName", "Equipment")
        reason = f"An admin set the status of {eq_name} to {new_status}."
        await _remove_equipment_from_bookings(
            equipment_id, eq_name, reason, background_tasks, notify_users=notify_users
        )

    if "imageUrl" in changes and old_image_url and old_image_url != changes["imageUrl"]:
        await delete_image(old_image_url)

    return equipment_out(doc)


@router.delete("/{equipment_id}", status_code=204)
async def delete_equipment(
    equipment_id: str,
    background_tasks: BackgroundTasks,
    notifyUsers: bool = Query(default=True),
    _admin: dict = Depends(require_role("admin")),
):
    """Deleting equipment removes it from active/future bookings (past bookings remain)."""
    object_id = parse_object_id(equipment_id, "Equipment")
    doc = await equipment.find_one_and_delete({"_id": object_id})
    if doc is None:
        raise HTTPException(status_code=404, detail="Equipment not found.")

    eq_name = doc.get("equipmentName", "Equipment")
    reason = f"An admin removed {eq_name} from the laboratory equipment inventory."
    await _remove_equipment_from_bookings(
        equipment_id, eq_name, reason, background_tasks, notify_users=notifyUsers
    )
    await delete_image(doc.get("imageUrl"))
    return Response(status_code=204)