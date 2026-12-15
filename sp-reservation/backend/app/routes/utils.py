# utils.py

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import HTTPException


def parse_object_id(value: str, what: str = "Item") -> ObjectId:
    """Turns the text id from the URL into a MongoDB id, or answers 404."""
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(status_code=404, detail=f"{what} not found.")
