"""Configure environment variables for the application."""

from pydantic import PostgresDsn, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """App configuration settings."""

    # Application settings
    PROJECT_NAME: str

    # Database configuration (PostgreSQL)
    DATABASE_URL: PostgresDsn

    # Keycloak settings
    KEYCLOAK_URL: str = "http://localhost:8080"
    KEYCLOAK_INTERNAL_URL: str | None = None
    KEYCLOAK_REALM: str = "spop"
    KEYCLOAK_AUDIENCE: str = "spop"
    KEYCLOAK_CLIENT_ID: str = "spop"
    KEYCLOAK_CLIENT_UUID: str = ""
    KEYCLOAK_ADMIN_CLIENT_ID: str
    KEYCLOAK_ADMIN_CLIENT_SECRET: SecretStr
    KEYCLOAK_JWT_ALGORITHMS: list[str] = ["RS256"]
    KEYCLOAK_ROLE_PREFIX: str = "role:"

    # Ignore extra environment variables not defined in this class
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )


# Singleton instance to be used throughout the app
settings = Settings()
