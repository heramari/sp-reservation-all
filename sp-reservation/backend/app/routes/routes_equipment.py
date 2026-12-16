# routes_equipment.py
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from app.db import bookings, equipment
from app.deps import get_current_user, require_role
from app.routes.routes_images import delete_image
from app.routes.utils import parse_object_id

router = APIRouter(prefix="/equipment", tags=["equipment"])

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


async def _remove_equipment_from_bookings(equipment_id: str, equipment_name: str) -> None:
    """Pulls the equipment from all bookings without deleting the bookings themselves."""
    match_filter = {
        "$or": [
            {"reservedEquipment.equipmentId": equipment_id},
            {"reservedEquipment.equipmentName": equipment_name},
        ]
    }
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
    _admin: dict = Depends(require_role("admin")),
):
    object_id = parse_object_id(equipment_id, "Equipment")
    changes = body.model_dump(exclude_unset=True)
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

    # Remove this equipment from existing bookings while keeping the room bookings intact
    if changes.get("status") in {"maintenance", "unavailable"}:
        await _remove_equipment_from_bookings(
            equipment_id, doc.get("equipmentName", "")
        )

    if "imageUrl" in changes and old_image_url and old_image_url != changes["imageUrl"]:
        await delete_image(old_image_url)

    return equipment_out(doc)


@router.delete("/{equipment_id}", status_code=204)
async def delete_equipment(equipment_id: str, _admin: dict = Depends(require_role("admin"))):
    """Deleting equipment also removes it from existing bookings (the page warns about this)."""
    object_id = parse_object_id(equipment_id, "Equipment")
    doc = await equipment.find_one_and_delete({"_id": object_id})
    if doc is None:
        raise HTTPException(status_code=404, detail="Equipment not found.")

    await _remove_equipment_from_bookings(
        equipment_id, doc.get("equipmentName", "")
    )
    await delete_image(doc.get("imageUrl"))
    return Response(status_code=204)