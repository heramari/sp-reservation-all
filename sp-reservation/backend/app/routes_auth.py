from datetime import datetime, timezone
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field

from .config import settings
from .db import users
from .deps import get_signed_in_user
from .emails import send_new_registration_email
from .google_oauth import GoogleAuthError, exchange_code, verify_id_token
from .security import COOKIE_NAME, create_session_token

router = APIRouter(prefix="/auth", tags=["auth"])


class GoogleLoginIn(BaseModel):
    code: str


class CompleteProfileIn(BaseModel):
    firstName: str = Field(..., min_length=1)
    middleInitial: str = ""
    lastName: str = Field(..., min_length=1)
    userClassification: str = Field(..., min_length=1)
    studentId: str | None = None
    degreeProgram: str | None = None
    major: str | None = None
    institution: str | None = None
    adviserName: str | None = None


class ProfileUpdateIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    firstName: str | None = Field(default=None, min_length=1, max_length=100)
    middleInitial: str | None = Field(default=None, max_length=5)
    lastName: str | None = Field(default=None, min_length=1, max_length=100)
    userClassification: str | None = Field(default=None, min_length=1, max_length=100)
    studentId: str | None = Field(default=None, max_length=50)
    degreeProgram: str | None = Field(default=None, max_length=120)
    major: str | None = Field(default=None, max_length=120)
    institution: str | None = Field(default=None, max_length=120)
    adviserName: str | None = Field(default=None, max_length=120)


def public_user(user: dict) -> dict:
    """Fields exposed to React—includes approvalStatus so the router knows where to send them."""
    return {
        "userId": str(user["_id"]),
        "firstName": user.get("firstName", ""),
        "middleInitial": user.get("middleInitial", ""),
        "lastName": user.get("lastName", ""),
        "email": user["email"],
        "profilePicture": user.get("profilePicture"),
        "userClassification": user.get("userClassification"),
        "role": user.get("role", "user"),
        "approvalStatus": user.get("approvalStatus", "incomplete"),
        "studentId": user.get("studentId"),
        "degreeProgram": user.get("degreeProgram"),
        "major": user.get("major"),
        "institution": user.get("institution"),
        "adviserName": user.get("adviserName"),
    }


def _set_cookie(response: Response, user_id: str) -> None:
    response.set_cookie(
        key=COOKIE_NAME,
        value=create_session_token(user_id),
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        max_age=settings.session_hours * 3600,
        path="/",
    )


@router.post("/google")
async def google_login(body: GoogleLoginIn, response: Response):
    try:
        token = await exchange_code(body.code)
        info = await verify_id_token(token)
    except GoogleAuthError as exc:
        raise HTTPException(
            status_code=401, detail={"code": "google_failed", "message": str(exc)}
        )

    google_id = info["sub"]
    email = info["email"].lower()

    user = await users.find_one({"googleId": google_id})

    # Link pre-seeded account (like seed_admin.py) on first Google sign-in
    if user is None:
        user = await users.find_one({"email": email, "googleId": None})
        if user is not None:
            updates = {"googleId": google_id}
            if not user.get("profilePicture") and info.get("picture"):
                updates["profilePicture"] = info["picture"]
            await users.update_one({"_id": user["_id"]}, {"$set": updates})
            user.update(updates)

    # Brand-new user: create an "incomplete" profile record and let React route them to onboarding
    if user is None:
        new_user = {
            "firstName": info.get("given_name", ""),
            "middleInitial": "",
            "lastName": info.get("family_name", ""),
            "email": email,
            "profilePicture": info.get("picture"),
            "googleId": google_id,
            "role": "user",
            "approvalStatus": "incomplete",
            "userClassification": None,
            "studentId": None,
            "degreeProgram": None,
            "major": None,
            "institution": None,
            "adviserName": None,
            "createdAt": datetime.now(timezone.utc),
        }
        result = await users.insert_one(new_user)
        new_user["_id"] = result.inserted_id
        user = new_user

    _set_cookie(response, str(user["_id"]))
    return public_user(user)


@router.post("/complete-profile")
async def complete_profile(
    body: CompleteProfileIn,
    background_tasks: BackgroundTasks,
    user: dict = Depends(get_signed_in_user),
):
    """Saves personal/academic info from onboarding, moves the user to 'pending', and emails all admins."""
    if user.get("approvalStatus") == "approved":
        raise HTTPException(status_code=400, detail="Your account is already approved.")

    updates = {
        **body.model_dump(),
        "approvalStatus": "pending",
        "submittedAt": datetime.now(timezone.utc),
    }
    await users.update_one({"_id": user["_id"]}, {"$set": updates})
    user.update(updates)

    # Gather all admin email addresses
    admin_docs = await users.find(
        {"role": "admin", "email": {"$exists": True, "$ne": ""}},
        {"email": 1},
    ).to_list(100)
    admin_emails = [doc["email"] for doc in admin_docs if doc.get("email")]

    # Build display name for the email
    middle = f" {body.middleInitial.strip()}." if body.middleInitial.strip() else ""
    full_name = f"{body.firstName.strip()}{middle} {body.lastName.strip()}"

    background_tasks.add_task(
        send_new_registration_email,
        admin_emails=admin_emails,
        user_name=full_name,
        user_email=user["email"],
        classification=body.userClassification,
        degree_program=body.degreeProgram or "",
        avatar_url=user.get("profilePicture") or "",
    )

    return public_user(user)


@router.patch("/profile")
async def update_profile(
    body: ProfileUpdateIn,
    user: dict = Depends(get_signed_in_user),
):
    """Updates personal/academic info from MyProfile in MongoDB."""
    changes = body.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=422, detail="Nothing to update.")

    for nullable_field in ("studentId", "degreeProgram", "major", "institution", "adviserName"):
        if nullable_field in changes and changes[nullable_field] == "":
            changes[nullable_field] = None

    changes["updatedAt"] = datetime.now(timezone.utc)
    await users.update_one({"_id": user["_id"]}, {"$set": changes})
    user.update(changes)
    return public_user(user)


@router.get("/me")
async def me(user: dict = Depends(get_signed_in_user)):
    """Called on page load so React knows whether to show Onboarding, Pending, or the App."""
    return public_user(user)


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}