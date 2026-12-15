# app/routes/routes_users.py
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import users
from app.deps import require_role
from app.routes_auth import public_user
from .utils import parse_object_id

router = APIRouter(prefix="/users", tags=["users"])


class ApprovalUpdateIn(BaseModel):
    approvalStatus: Literal["approved", "disapproved", "pending"]


class RoleUpdateIn(BaseModel):
    role: Literal["admin", "faculty", "user"]


def _to_ms(value) -> int:
    if isinstance(value, (int, float)):
        return int(value)
    if isinstance(value, datetime):
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        return int(value.timestamp() * 1000)
    return int(datetime.now(timezone.utc).timestamp() * 1000)


def user_record_out(doc: dict) -> dict:
    submitted = doc.get("submittedAt") or doc.get("createdAt")
    return {
        **public_user(doc),
        "createdAt": _to_ms(submitted),
    }


@router.get("")
async def list_users(_admin: dict = Depends(require_role("admin"))):
    """Lists all users for the admin Approvals and Users pages."""
    docs = await users.find({}).sort("createdAt", -1).to_list(1000)
    return [user_record_out(doc) for doc in docs]


@router.patch("/{user_id}/approval")
async def update_user_approval(
    user_id: str,
    body: ApprovalUpdateIn,
    _admin: dict = Depends(require_role("admin")),
):
    """Approves or disapproves a user's registration request."""
    object_id = parse_object_id(user_id, "User")
    existing = await users.find_one({"_id": object_id})
    if existing is None:
        raise HTTPException(status_code=404, detail="User not found.")

    updates = {
        "approvalStatus": body.approvalStatus,
        "reviewedAt": datetime.now(timezone.utc),
    }
    await users.update_one({"_id": object_id}, {"$set": updates})
    existing.update(updates)
    return user_record_out(existing)


@router.patch("/{user_id}/role")
async def update_user_role(
    user_id: str,
    body: RoleUpdateIn,
    admin: dict = Depends(require_role("admin")),
):
    """Promotes a user to admin or demotes an admin to regular user."""
    object_id = parse_object_id(user_id, "User")
    if object_id == admin["_id"] and body.role != "admin":
        raise HTTPException(
            status_code=400, detail="You cannot remove your own admin role."
        )

    existing = await users.find_one({"_id": object_id})
    if existing is None:
        raise HTTPException(status_code=404, detail="User not found.")

    updates = {
        "role": body.role,
        "updatedAt": datetime.now(timezone.utc),
    }
    await users.update_one({"_id": object_id}, {"$set": updates})
    existing.update(updates)
    return user_record_out(existing)


@router.delete("/{user_id}")
async def delete_user(
    user_id: str,
    admin: dict = Depends(require_role("admin")),
):
    """Deletes a user account from MongoDB."""
    object_id = parse_object_id(user_id, "User")
    if object_id == admin["_id"]:
        raise HTTPException(
            status_code=400, detail="You cannot delete your own account."
        )

    result = await users.delete_one({"_id": object_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found.")

    return {"ok": True}