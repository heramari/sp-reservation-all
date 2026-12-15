# db.py

from pymongo import AsyncMongoClient

from .config import settings

# PyMongo's built-in async client (it replaces Motor, which is deprecated).
client = AsyncMongoClient(settings.mongodb_uri)
db = client[settings.mongodb_db]

users = db["users"]
rooms = db["rooms"]
equipment = db["equipment"]
reservations = db["reservations"]


async def create_indexes() -> None:
    """Runs at startup. Safe to run again: MongoDB skips indexes that already exist."""
    # One account per email.
    await users.create_index("email", unique=True)

    # One account per Google ID. Only documents that HAVE a googleId are checked,
    # so several admin accounts that haven't signed in yet can exist without one.
    await users.create_index(
        "googleId",
        unique=True,
        partialFilterExpression={"googleId": {"$type": "string"}},
    )