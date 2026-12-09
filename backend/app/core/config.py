"""Configure environment variables for the application."""

from pydantic import PostgresDsn
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """App configuration settings."""

    # Application settings
    PROJECT_NAME: str

    # Database configuration (PostgreSQL)
    DATABASE_URL: PostgresDsn

    # JWT and Security settings
    KEYCLOAK_URL: str = "http://localhost:8080"
    REALM: str = "spop"
    AUDIENCE: str = "spop"
    JWT_ALGORITHMS: list[str] = ["RS256"]

    # Ignore extra environment variables not defined in this class
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )


# Singleton instance to be used throughout the app
settings = Settings()
