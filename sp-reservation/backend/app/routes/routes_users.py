# app/routes/routes_users.py
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import BaseModel, Field

from app.db import users
from app.deps import require_role
from app.emails import send_approval_email, send_disapproval_email
from app.routes_auth import public_user
from .utils import parse_object_id

router = APIRouter(prefix="/users", tags=["users"])


class ApprovalUpdateIn(BaseModel):
    approvalStatus: Literal["approved", "disapproved", "pending"]
    reason: str | None = Field(default=None, max_length=1000)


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
    background_tasks: BackgroundTasks,
    _admin: dict = Depends(require_role("admin")),
):
    """Approves or disapproves a user's registration request and sends an email notification."""
    object_id = parse_object_id(user_id, "User")
    existing = await users.find_one({"_id": object_id})
    if existing is None:
        raise HTTPException(status_code=404, detail="User not found.")

    user_email = existing.get("email")
    first = (existing.get("firstName") or "").strip()
    last = (existing.get("lastName") or "").strip()
    full_name = f"{first} {last}".strip() or "User"

    # If disapproved, email them and delete their record so they can re-register later
    if body.approvalStatus == "disapproved":
        if user_email:
            background_tasks.add_task(
                send_disapproval_email,
                user_email=user_email,
                user_name=full_name,
                reason=(body.reason or "").strip(),
            )
        await users.delete_one({"_id": object_id})
        existing["approvalStatus"] = "disapproved"
        return user_record_out(existing)

    # Otherwise (approved / pending), update normally
    updates = {
        "approvalStatus": body.approvalStatus,
        "reviewedAt": datetime.now(timezone.utc),
    }
    await users.update_one({"_id": object_id}, {"$set": updates})
    existing.update(updates)

    if body.approvalStatus == "approved" and user_email:
        background_tasks.add_task(
            send_approval_email,
            user_email=user_email,
            user_name=full_name,
        )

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