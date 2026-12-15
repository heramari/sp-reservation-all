#deps.py

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import Depends, HTTPException, Request

from .db import users
from .security import COOKIE_NAME, read_session_token


async def get_signed_in_user(request: Request) -> dict:
    """Any authenticated Google user (incomplete, pending, or approved)."""
    token = request.cookies.get(COOKIE_NAME)
    user_id = read_session_token(token) if token else None
    if not user_id:
        raise HTTPException(status_code=401, detail="Not signed in.")

    try:
        user = await users.find_one({"_id": ObjectId(user_id)})
    except InvalidId:
        raise HTTPException(status_code=401, detail="Not signed in.")

    if not user:
        raise HTTPException(status_code=401, detail="Not signed in.")
    return user


async def get_current_user(user: dict = Depends(get_signed_in_user)) -> dict:
    """Use on all main app endpoints (bookings, rooms, equipment) that require admin approval."""
    if user.get("approvalStatus") != "approved":
        raise HTTPException(status_code=403, detail="Account not approved yet.")
    return user


def require_role(*allowed: str):
    """Use on admin-only endpoints, e.g. Depends(require_role("admin"))."""

    async def checker(user: dict = Depends(get_current_user)) -> dict:
        if user.get("role") not in allowed:
            raise HTTPException(status_code=403, detail="You do not have permission.")
        return user

    return checker