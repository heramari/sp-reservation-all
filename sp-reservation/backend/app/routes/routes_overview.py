# app/routes/routes_overview.py
import re
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Query

from app.db import bookings, equipment, rooms, users
from app.deps import require_role
from app.routes_auth import public_user

router = APIRouter(prefix="/overview", tags=["overview"])

LOCAL_TZ = timezone(timedelta(hours=8))  # Asia/Manila (UTC+8)

# What the search box may ask for. Singular and plural spellings both work,
# so "room" and "rooms" mean the same thing.
SCOPE_ALIASES = {
    "all": "all",
    "user": "users",
    "users": "users",
    "room": "rooms",
    "rooms": "rooms",
    "equipment": "equipment",
    "equipments": "equipment",
}


def _contains(text: str) -> dict:
    """A case-insensitive 'contains' filter for MongoDB.

    Special characters are escaped so the text is matched literally, but spaces are
    left alone for multi-word searches.
    """
    escaped = re.sub(r"([.^$*+?{}\[\]\\|()])", r"\\\1", text.strip())
    return {"$regex": escaped, "$options": "i"}


def _start_of_week(dt: datetime) -> datetime:
    """Returns Monday 00:00:00 in LOCAL_TZ for the given datetime."""
    local = dt.astimezone(LOCAL_TZ)
    monday = local - timedelta(days=local.weekday())
    return monday.replace(hour=0, minute=0, second=0, microsecond=0)


def _parse_start_dt(doc: dict) -> datetime | None:
    """Safely extracts a timezone-aware datetime from a booking document."""
    raw = doc.get("startDateTime") or doc.get("start")
    if isinstance(raw, datetime):
        return raw if raw.tzinfo else raw.replace(tzinfo=timezone.utc)
    if isinstance(raw, str):
        try:
            dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
            return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        except ValueError:
            return None
    return None


@router.get("")
async def get_overview(_admin: dict = Depends(require_role("admin"))):
    # 1. Stat card counts (using approvalStatus)
    total_reservations = await bookings.count_documents({})
    approved_users = await users.count_documents({"approvalStatus": "approved"})
    pending_users = await users.count_documents({"approvalStatus": "pending"})

    # 2. Weekly Monday–Sunday buckets in UTC+8
    now_local = datetime.now(LOCAL_TZ)
    this_week_start = _start_of_week(now_local)
    last_week_start = this_week_start - timedelta(days=7)

    all_bookings = await bookings.find(
        {}, {"startDateTime": 1, "start": 1}
    ).to_list(10000)

    this_week = [0] * 7
    last_week = [0] * 7

    for doc in all_bookings:
        dt = _parse_start_dt(doc)
        if not dt:
            continue

        local_dt = dt.astimezone(LOCAL_TZ)
        day_idx = local_dt.weekday()  # 0 = Monday ... 6 = Sunday

        if this_week_start <= local_dt < this_week_start + timedelta(days=7):
            this_week[day_idx] += 1
        elif last_week_start <= local_dt < this_week_start:
            last_week[day_idx] += 1

    return {
        "stats": {
            "totalReservations": total_reservations,
            "approvedUsers": approved_users,
            "pendingUsers": pending_users,
        },
        "bookings": {
            "this-week": this_week,
            "last-week": last_week,
        },
    }


@router.get("/search")
async def search_overview(
    q: str = Query(..., min_length=1),
    scope: str = Query("all"),
    _admin: dict = Depends(require_role("admin")),
):
    wanted = SCOPE_ALIASES.get(scope.strip().lower())
    if wanted is None:
        raise HTTPException(
            status_code=422,
            detail=f"Unknown search scope '{scope}'. Use: all, users, rooms, or equipment.",
        )

    pattern = _contains(q)
    results = {"users": [], "rooms": [], "equipment": []}

    if wanted in ("all", "users"):
        cursor = users.find(
            {
                "$or": [
                    {"fullName": pattern},
                    {"full_name": pattern},
                    {"name": pattern},
                    {"firstName": pattern},
                    {"lastName": pattern},
                    {"email": pattern},
                ]
            }
        ).limit(10)
        docs = await cursor.to_list(10)
        for d in docs:
            u = public_user(d)
            results["users"].append(
                {
                    "id": str(d["_id"]),
                    "type": "user",
                    "title": (
                        u.get("name")
                        or u.get("fullName")
                        or f"{u.get('firstName', '')} {u.get('lastName', '')}".strip()
                        or u.get("email", "Unnamed User")
                    ),
                    "subtitle": u.get("email", ""),
                    "classification": (
                        u.get("classification")
                        or u.get("userClassification")
                        or u.get("category")
                        or u.get("position")
                        or u.get("type")
                        or ""
                    ),
                    "meta": u.get("approvalStatus", ""),
                    "role": u.get("role", "user"),
                }
            )

    if wanted in ("all", "rooms"):
        cursor = rooms.find(
            {
                "$or": [
                    {"roomName": pattern},
                    {"location": pattern},
                    {"status": pattern},
                ]
            }
        ).limit(10)
        docs = await cursor.to_list(10)
        results["rooms"] = [
            {
                "id": str(d["_id"]),
                "type": "room",
                "title": d.get("roomName", "Unnamed Room"),
                "subtitle": d.get("location", ""),
                "capacity": d.get("capacity"),
                "meta": d.get("status", "available"),
            }
            for d in docs
        ]

    if wanted in ("all", "equipment"):
        cursor = equipment.find(
            {
                "$or": [
                    {"equipmentName": pattern},
                    {"description": pattern},
                    {"location": pattern},
                    {"status": pattern},
                ]
            }
        ).limit(10)
        docs = await cursor.to_list(10)
        results["equipment"] = [
            {
                "id": str(d["_id"]),
                "type": "equipment",
                "title": d.get("equipmentName", "Unnamed Equipment"),
                "subtitle": d.get("location") or d.get("description", ""),
                "quantity": d.get("totalQuantity")
                or d.get("quantity")
                or d.get("total_quantity"),
                "meta": d.get("status", "available"),
            }
            for d in docs
        ]

    return results