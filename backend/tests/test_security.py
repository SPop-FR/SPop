from types import SimpleNamespace
from unittest.mock import AsyncMock
from uuid import UUID

import jwt
import pytest
from fastapi import HTTPException

from app.core import deps
from app.core.config import settings
from app.core.enums import Permission
from app.schemas.user import UserCreateAdmin

USER_ID = UUID("00000000-0000-0000-0000-000000000001")
CLAIMS = {
    "sub": str(USER_ID),
    "email": "admin@test.fr",
    "given_name": "Admin",
    "family_name": "Test",
    "resource_access": {
        "spop": {
            "roles": [
                "role:admin",
                "create_user",
                "read_users",
                "update_user",
            ]
        }
    },
}


def mock_valid_token(mocker, payload=CLAIMS):
    mocker.patch.object(
        deps.jwks_client,
        "get_signing_key_from_jwt",
        return_value=SimpleNamespace(key="signing-key"),
    )
    return mocker.patch.object(deps.jwt, "decode", return_value=payload)


@pytest.mark.asyncio
async def test_get_current_user_validates_token_and_loads_user(mocker):
    db = object()
    user = SimpleNamespace(
        id=USER_ID,
        email="admin@test.fr",
        role="admin",
        first_name="Admin",
        last_name="Test",
        is_active=True,
        has_driving_license=False,
        picture_path=None,
        created_at=None,
        teams=[],
    )
    decode = mock_valid_token(mocker)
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

    assert result.role == "admin"
    assert result.permissions == [
        Permission.CREATE_USER,
        Permission.READ_USERS,
        Permission.UPDATE_USER,
    ]
    decode.assert_called_once_with(
        "keycloak-token",
        "signing-key",
        algorithms=settings.KEYCLOAK_JWT_ALGORITHMS,
        audience=settings.KEYCLOAK_AUDIENCE,
        issuer=deps.ISSUER,
    )
    get_user.assert_awaited_once_with(db, user_id=USER_ID)
    create_user.assert_not_awaited()


@pytest.mark.asyncio
async def test_get_current_user_creates_profile_with_role_without_prefix(mocker):
    db = object()
    mock_valid_token(mocker)
    mocker.patch.object(
        deps.user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=None),
    )
    created_user = SimpleNamespace(
        id=USER_ID,
        email="admin@test.fr",
        role="admin",
        first_name="Admin",
        last_name="Test",
        is_active=True,
        has_driving_license=False,
        picture_path=None,
        created_at=None,
        teams=[],
    )
    create_user = mocker.patch.object(
        deps.user_service,
        "create_user",
        new=AsyncMock(return_value=created_user),
    )

    result = await deps.get_current_user("keycloak-token", db)

    assert result.id == created_user.id
    assert result.role == "admin"
    create_user.assert_awaited_once_with(
        db=db,
        user_in=UserCreateAdmin(
            id=USER_ID,
            email=CLAIMS["email"],
            role="admin",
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
async def test_get_current_user_rejects_token_without_application_role(mocker):
    claims_without_role = {
        **CLAIMS,
        "resource_access": {"spop": {"roles": ["read_users"]}},
    }
    mock_valid_token(mocker, claims_without_role)

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("keycloak-token", object())

    assert error.value.status_code == 403
    assert error.value.detail == "User does not have a valid application role assigned."


@pytest.mark.asyncio
async def test_get_current_user_rejects_token_with_multiple_application_roles(mocker):
    claims_with_multiple_roles = {
        **CLAIMS,
        "resource_access": {
            "spop": {
                "roles": ["role:admin", "role:manager", "read_users"],
            }
        },
    }
    mock_valid_token(mocker, claims_with_multiple_roles)

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("keycloak-token", object())

    assert error.value.status_code == 403


@pytest.mark.asyncio
async def test_get_current_user_rejects_disabled_user(mocker):
    mock_valid_token(mocker)
    mocker.patch.object(
        deps.user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=SimpleNamespace(is_active=False)),
    )

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("keycloak-token", object())

    assert error.value.status_code == 403


@pytest.mark.asyncio
async def test_get_current_user_does_not_reconcile_existing_user_role(mocker):
    db = object()
    user = SimpleNamespace(
        id=USER_ID,
        email="admin@test.fr",
        role="volunteer",
        first_name="Admin",
        last_name="Test",
        is_active=True,
        has_driving_license=False,
        picture_path=None,
        created_at=None,
        teams=[],
    )
    mock_valid_token(mocker)
    mocker.patch.object(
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

    assert result.role == "volunteer"
    assert result.permissions == [
        Permission.CREATE_USER,
        Permission.READ_USERS,
        Permission.UPDATE_USER,
    ]
    create_user.assert_not_awaited()
