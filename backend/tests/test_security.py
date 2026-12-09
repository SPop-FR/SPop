"""Tests for Keycloak token validation and user provisioning."""

from types import SimpleNamespace
from unittest.mock import AsyncMock
from uuid import UUID

import jwt
import pytest
from fastapi import HTTPException

from app.core import deps
from app.core.config import settings
from app.schemas.user import UserCreateAdmin

USER_ID = UUID("00000000-0000-0000-0000-000000000001")
CLAIMS = {
    "sub": str(USER_ID),
    "email": "admin@test.fr",
    "given_name": "Admin",
    "family_name": "Test",
}


@pytest.mark.asyncio
async def test_get_current_user_validates_keycloak_token_and_loads_user(mocker):
    db = object()
    user = SimpleNamespace(id=USER_ID, is_active=True)
    mocker.patch.object(
        deps.jwks_client,
        "get_signing_key_from_jwt",
        return_value=SimpleNamespace(key="signing-key"),
    )
    decode = mocker.patch.object(deps.jwt, "decode", return_value=CLAIMS)
    get_user = mocker.patch.object(
        deps.user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=user),
    )
    create_user = mocker.patch.object(
        deps.user_service,
        "create_user",
        new=AsyncMock(),
    )

    result = await deps.get_current_user("keycloak-token", db)

    assert result is user
    decode.assert_called_once_with(
        "keycloak-token",
        "signing-key",
        algorithms=settings.JWT_ALGORITHMS,
        audience=settings.AUDIENCE,
        issuer=deps.ISSUER,
    )
    get_user.assert_awaited_once_with(db, user_id=USER_ID)
    create_user.assert_not_awaited()


@pytest.mark.asyncio
async def test_get_current_user_creates_profile_for_first_login(mocker):
    db = object()
    mocker.patch.object(
        deps.jwks_client,
        "get_signing_key_from_jwt",
        return_value=SimpleNamespace(key="signing-key"),
    )
    mocker.patch.object(deps.jwt, "decode", return_value=CLAIMS)
    mocker.patch.object(
        deps.user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=None),
    )
    created_user = SimpleNamespace(id=USER_ID, is_active=True)
    create_user = mocker.patch.object(
        deps.user_service,
        "create_user",
        new=AsyncMock(return_value=created_user),
    )

    result = await deps.get_current_user("keycloak-token", db)

    assert result is created_user
    create_user.assert_awaited_once_with(
        db=db,
        user_in=UserCreateAdmin(
            id=USER_ID,
            email=CLAIMS["email"],
            first_name=CLAIMS["given_name"],
            last_name=CLAIMS["family_name"],
        ),
    )


@pytest.mark.asyncio
async def test_get_current_user_rejects_invalid_token(mocker):
    mocker.patch.object(
        deps.jwks_client,
        "get_signing_key_from_jwt",
        side_effect=jwt.InvalidTokenError,
    )

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("invalid-token", object())

    assert error.value.status_code == 401
    assert error.value.headers["WWW-Authenticate"] == "Bearer"


@pytest.mark.asyncio
async def test_get_current_user_rejects_disabled_user(mocker):
    mocker.patch.object(
        deps.jwks_client,
        "get_signing_key_from_jwt",
        return_value=SimpleNamespace(key="signing-key"),
    )
    mocker.patch.object(deps.jwt, "decode", return_value=CLAIMS)
    mocker.patch.object(
        deps.user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=SimpleNamespace(is_active=False)),
    )

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("keycloak-token", object())

    assert error.value.status_code == 403
