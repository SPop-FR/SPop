"""Dependencies for FastAPI routes (Database, Security, etc.)."""

from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2AuthorizationCodeBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.schemas.user import (
    CurrentUserResponse,
    UserCreateAdmin,
    UserResponse,
    UserUpdate,
)
from app.services import auth, keycloak_admin
from app.services import user as user_service

oauth2_scheme = OAuth2AuthorizationCodeBearer(
    authorizationUrl=f"{auth.ISSUER}/protocol/openid-connect/auth",
    tokenUrl=f"{auth.ISSUER}/protocol/openid-connect/token",
)


async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> CurrentUserResponse:
    """
    Validate the JWT token and return the current user asynchronously.
    Enforces strict security checks (expiration, signature, user status).
    """
    try:
        payload = auth.validate_jwt_token(token)
        user_id = auth.extract_user_id(payload)
        roles, permissions = auth.extract_role_and_permissions(payload)
        user = await user_service.get_user_by_id(db, user_id=user_id)
        if user is not None and not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="The user account has been disabled.",
            )

        if user is None:
            user = await user_service.create_user(
                db=db,
                user_in=UserCreateAdmin(
                    id=user_id,
                    email=str(payload.get("email")),
                    role=roles[0] if len(roles) == 1 else "pending",
                    first_name=str(payload.get("given_name")),
                    last_name=str(payload.get("family_name")),
                ),
            )
            await keycloak_admin.sync_user_role(db, user, roles)
        else:
            user = await keycloak_admin.sync_user_role(db, user, roles)
            user = await user_service.update_user(
                db=db,
                user=user,
                user_in=UserUpdate(
                    email=str(payload.get("email")),
                    role=user.role,
                    first_name=str(payload.get("given_name")),
                    last_name=str(payload.get("family_name")),
                    has_driving_license=user.has_driving_license,
                    is_active=user.is_active,
                ),
            )

        profile = UserResponse.model_validate(user)
        return CurrentUserResponse.model_validate(
            {**profile.model_dump(), "permissions": permissions}
        )
    except keycloak_admin.KeycloakAdminError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not validate token.",
        ) from exc
