#security.py

from datetime import datetime, timedelta, timezone

import jwt

from .config import settings

COOKIE_NAME = "session"
ALGORITHM = "HS256"


def create_session_token(user_id: str) -> str:
    """A signed token that only says WHO the user is and when it expires.
    Role and approval status are looked up from the database on every request."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "iat": now,
        "exp": now + timedelta(hours=settings.session_hours),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=ALGORITHM)


def read_session_token(token: str) -> str | None:
    """Returns the user id, or None if the token is fake, edited, or expired."""
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        return None
    return payload.get("sub")
