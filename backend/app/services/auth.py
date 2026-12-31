"""JWT validation and claim extraction helpers for Keycloak tokens."""

from uuid import UUID

import jwt
from fastapi import HTTPException, status
from jwt import PyJWKClient

from app.core.config import settings
from app.core.enums import Permission

ISSUER = f"{settings.KEYCLOAK_URL}/realms/{settings.KEYCLOAK_REALM}"
INTERNAL_URL = settings.KEYCLOAK_INTERNAL_URL or settings.KEYCLOAK_URL
JWKS_URL = (
    f"{INTERNAL_URL}/realms/{settings.KEYCLOAK_REALM}/protocol/openid-connect/certs"
)

jwks_client = PyJWKClient(JWKS_URL)


def validate_jwt_token(token: str | bytes) -> dict:
    """Validate JWT Token and returns the token's payload

    Parameters:
    token (str | bytes): The token to validate.

    Returns:
    dict: Payload of the token

    Raises:
    HTTPException: When the token is invalid
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid authentication credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        signing_key = jwks_client.get_signing_key_from_jwt(token)
        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=settings.KEYCLOAK_JWT_ALGORITHMS,
            audience=settings.KEYCLOAK_AUDIENCE,
            issuer=ISSUER,
        )
        user_id_str: str | None = payload.get("sub")
        if user_id_str is None:
            raise credentials_exception
        return payload
    except (jwt.PyJWTError, ValueError) as exc:
        raise credentials_exception from exc


def extract_user_id(payload: dict) -> UUID:
    """Extract the user id from the payload."""
    return UUID(payload.get("sub"))


def extract_role_and_permissions(
    payload: dict,
) -> tuple[list[str], list[Permission]]:
    """Read application roles and recognized permissions from a JWT."""
    client_roles: list[str] = (
        payload.get("resource_access", {})
        .get(settings.KEYCLOAK_CLIENT_ID, {})
        .get("roles", [])
    )
    role_names = [
        item.removeprefix(settings.KEYCLOAK_ROLE_PREFIX)
        for item in client_roles
        if item.startswith(settings.KEYCLOAK_ROLE_PREFIX)
        and item != settings.KEYCLOAK_ROLE_PREFIX
    ]
    permissions = [
        permission for permission in Permission if permission.value in client_roles
    ]
    return role_names, permissions
