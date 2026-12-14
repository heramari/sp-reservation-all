#config.py
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    """Reads values from the .env file (see .env.example)."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    mongodb_uri: str
    mongodb_db: str = "abtlab_reserve"

    google_client_id: str
    google_client_secret: str

    jwt_secret: str
    session_hours: int = 8

    frontend_origin: str = "http://localhost:5173"
    cookie_secure: bool = False  # True when the site runs on HTTPS


settings = Settings()
