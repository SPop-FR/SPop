"""Dependencies for FastAPI routes (Database, Security, etc.)."""

from typing import Annotated
from uuid import UUID

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2AuthorizationCodeBearer
from jwt import PyJWKClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.database import get_db
from app.schemas.user import CurrentUserResponse, UserCreateAdmin, UserResponse
from app.services import keycloak_admin
from app.services import user as user_service

ISSUER = f"{settings.KEYCLOAK_URL}/realms/{settings.KEYCLOAK_REALM}"
JWKS_URL = f"{ISSUER}/protocol/openid-connect/certs"

jwks_client = PyJWKClient(JWKS_URL)
oauth2_scheme = OAuth2AuthorizationCodeBearer(
    authorizationUrl=f"{ISSUER}/protocol/openid-connect/auth",
    tokenUrl=f"{ISSUER}/protocol/openid-connect/token",
)


async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> CurrentUserResponse:
    """
    Validate the JWT token and return the current user asynchronously.
    Enforces strict security checks (expiration, signature, user status).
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

        user_id = UUID(user_id_str)
    except (jwt.InvalidTokenError, ValueError) as exc:
        raise credentials_exception from exc

    role, permissions = keycloak_admin.extract_role_and_permissions(payload)
    # Appel asynchrone du service
    user = await user_service.get_user_by_id(db, user_id=user_id)
    if user is None:
        user = await user_service.create_user(
            db=db,
            user_in=UserCreateAdmin(
                id=user_id,
                email=str(payload.get("email")),
                role=role,
                first_name=str(payload.get("given_name")),
                last_name=str(payload.get("family_name")),
            ),
        )
    elif not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="The user account has been disabled",
        )

    profile = UserResponse.model_validate(user)
    return CurrentUserResponse.model_validate(
        {**profile.model_dump(), "permissions": permissions}
    )
