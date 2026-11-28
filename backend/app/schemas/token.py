"""Pydantic schemas for JWT tokens."""

from pydantic import BaseModel


class Token(BaseModel):
    """JSON payload for the access token response."""

    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    """JWT payload content (used later to decode and validate the token)."""

    sub: str | None = None
