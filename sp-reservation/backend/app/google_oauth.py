#google_oauth.py

import asyncio

import httpx
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

from .config import settings

TOKEN_URL = "https://oauth2.googleapis.com/token"


class GoogleAuthError(Exception):
    """Raised when Google sign-in can't be trusted."""


async def exchange_code(code: str) -> str:
    """Trades the one-time code from the browser for Google's ID token.
    This needs the client secret, which is why it happens on the server."""
    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.post(
            TOKEN_URL,
            data={
                "code": code,
                "client_id": settings.google_client_id,
                "client_secret": settings.google_client_secret,
                "redirect_uri": "postmessage",  # required value for the popup flow
                "grant_type": "authorization_code",
            },
        )

    if response.status_code != 200:
        raise GoogleAuthError("Google did not accept the sign-in. Please try again.")

    token = response.json().get("id_token")
    if not token:
        raise GoogleAuthError("Google did not return an ID token.")
    return token


def _verify(token: str) -> dict:
    # Checks Google's signature, the expiry time, and that the token was made for OUR app.
    return id_token.verify_oauth2_token(
        token, google_requests.Request(), settings.google_client_id
    )


async def verify_id_token(token: str) -> dict:
    """Returns Google's verified claims: sub, email, given_name, family_name, picture."""
    try:
        info = await asyncio.to_thread(_verify, token)  # the check is blocking, so run it off the event loop
    except ValueError as exc:
        raise GoogleAuthError("Invalid Google token.") from exc

    if not info.get("email_verified"):
        raise GoogleAuthError("Your Google email is not verified.")
    return info
