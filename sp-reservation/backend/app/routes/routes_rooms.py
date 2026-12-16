# routes_rooms.py
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from app.db import bookings, rooms
from app.deps import get_current_user, require_role
from .routes_images import delete_image
from .utils import parse_object_id

router = APIRouter(prefix="/rooms", tags=["rooms"])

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
async def update_room(room_id: str, body: RoomUpdate, _admin: dict = Depends(require_role("admin"))):
    object_id = parse_object_id(room_id, "Room")
    changes = body.model_dump(exclude_unset=True)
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

    # Cancel all bookings for this room if it is placed in Maintenance or Unavailable
    if changes.get("status") in {"maintenance", "unavailable"}:
        await bookings.delete_many({"roomId": room_id})

    if "imageUrl" in changes and old_image_url and old_image_url != changes["imageUrl"]:
        await delete_image(old_image_url)

    return room_out(doc)


@router.delete("/{room_id}", status_code=204)
async def delete_room(room_id: str, _admin: dict = Depends(require_role("admin"))):
    """Deleting a room also cancels every booking for it (the page warns about this)."""
    object_id = parse_object_id(room_id, "Room")
    doc = await rooms.find_one_and_delete({"_id": object_id})
    if doc is None:
        raise HTTPException(status_code=404, detail="Room not found.")

    await bookings.delete_many({"roomId": room_id})
    await delete_image(doc.get("imageUrl"))
    return Response(status_code=204)