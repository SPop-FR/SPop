"""Configure environment variables for the application."""

from pydantic import Field, PostgresDsn, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """App configuration settings."""

    # Application settings
    PROJECT_NAME: str

    # Database configuration (PostgreSQL)
    DATABASE_URL: PostgresDsn

    # JWT and Security settings
    SECRET_KEY: SecretStr = Field(min_length=32)
    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int

    # Ignore extra environment variables not defined in this class
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )


# Singleton instance to be used throughout the app
settings = Settings()
