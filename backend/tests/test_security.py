from types import SimpleNamespace
from unittest.mock import AsyncMock
from uuid import UUID

import jwt
import pytest
from fastapi import HTTPException

from app.core import deps
from app.core.config import settings
from app.core.enums import Permission
from app.schemas.user import UserCreateAdmin, UserUpdate
from app.services import auth, keycloak_admin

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
        auth.jwks_client,
        "get_signing_key_from_jwt",
        return_value=SimpleNamespace(key="signing-key"),
    )
    return mocker.patch.object(auth.jwt, "decode", return_value=payload)


def test_extract_role_and_permissions_extracts_roles_and_recognized_permissions():
    roles, permissions = auth.extract_role_and_permissions(
        {
            "resource_access": {
                settings.KEYCLOAK_CLIENT_ID: {
                    "roles": [
                        f"{settings.KEYCLOAK_ROLE_PREFIX}manager",
                        f"{settings.KEYCLOAK_ROLE_PREFIX}",
                        "read_users",
                        "unknown_permission",
                    ]
                }
            }
        }
    )

    assert roles == ["manager"]
    assert permissions == [Permission.READ_USERS]


def test_extract_role_and_permissions_supports_custom_prefix(mocker):
    mocker.patch.object(settings, "KEYCLOAK_ROLE_PREFIX", ":role")

    roles, permissions = auth.extract_role_and_permissions(
        {
            "resource_access": {
                settings.KEYCLOAK_CLIENT_ID: {
                    "roles": [":roleadmin", "role:ignored", "read_users"]
                }
            }
        }
    )

    assert roles == ["admin"]
    assert permissions == [Permission.READ_USERS]


@pytest.mark.asyncio
async def test_get_current_user_validates_token_and_syncs_existing_user(mocker):
    db = object()
    user = SimpleNamespace(
        id=USER_ID,
        email="old@test.fr",
        role="admin",
        first_name="Old",
        last_name="Name",
        is_active=True,
        has_driving_license=True,
        picture_path=None,
        created_at=None,
        teams=[],
    )
    synced_user = SimpleNamespace(
        id=USER_ID,
        email="admin@test.fr",
        role="admin",
        first_name="Admin",
        last_name="Test",
        is_active=True,
        has_driving_license=True,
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
    update_user = mocker.patch.object(
        deps.user_service,
        "update_user",
        new=AsyncMock(return_value=synced_user),
    )
    mocker.patch.object(
        deps.keycloak_admin,
        "sync_user_role",
        new=AsyncMock(return_value=user),
    )
    create_user = mocker.patch.object(
        deps.user_service,
        "create_user",
        new=AsyncMock(),
    )

    result = await deps.get_current_user("keycloak-token", db)

    assert result.role == "admin"
    assert result.email == "admin@test.fr"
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
        issuer=auth.ISSUER,
    )
    get_user.assert_awaited_once_with(db, user_id=USER_ID)
    update_user.assert_awaited_once_with(
        db=db,
        user=user,
        user_in=UserUpdate(
            email="admin@test.fr",
            role="admin",
            first_name="Admin",
            last_name="Test",
            has_driving_license=True,
            is_active=True,
        ),
    )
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
    sync_role = mocker.patch.object(
        deps.keycloak_admin,
        "sync_user_role",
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
    sync_role.assert_awaited_once_with(db, created_user, ["admin"])


@pytest.mark.asyncio
async def test_get_current_user_rejects_invalid_token(mocker):
    mocker.patch.object(
        auth.jwks_client,
        "get_signing_key_from_jwt",
        side_effect=jwt.InvalidTokenError,
    )

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("invalid-token", object())

    assert error.value.status_code == 401
    assert error.value.headers["WWW-Authenticate"] == "Bearer"


@pytest.mark.asyncio
async def test_get_current_user_rejects_token_without_sub(mocker):
    claims_without_sub = {k: v for k, v in CLAIMS.items() if k != "sub"}
    mock_valid_token(mocker, claims_without_sub)

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("keycloak-token", object())

    assert error.value.status_code == 401
    assert error.value.headers["WWW-Authenticate"] == "Bearer"


@pytest.mark.asyncio
async def test_get_current_user_assigns_default_role_for_new_user_without_role(mocker):
    claims_without_role = {
        **CLAIMS,
        "resource_access": {"spop": {"roles": ["read_users"]}},
    }
    mock_valid_token(mocker, claims_without_role)
    mocker.patch.object(
        deps.user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=None),
    )
    sync_role = mocker.patch.object(
        keycloak_admin,
        "sync_user_role",
        new=AsyncMock(
            side_effect=HTTPException(
                status_code=401,
                detail="Your token is stale, please log back in.",
            )
        ),
    )
    create_user = mocker.patch.object(
        deps.user_service,
        "create_user",
        new=AsyncMock(),
    )

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("keycloak-token", object())

    assert error.value.status_code == 401
    assert error.value.detail == "Your token is stale, please log back in."
    sync_role.assert_awaited_once()
    create_user.assert_awaited_once()


@pytest.mark.asyncio
async def test_get_current_user_assigns_default_role_for_new_user_with_multiple_roles(
    mocker,
):
    claims_with_multiple_roles = {
        **CLAIMS,
        "resource_access": {
            "spop": {
                "roles": ["role:admin", "role:manager", "read_users"],
            }
        },
    }
    mock_valid_token(mocker, claims_with_multiple_roles)
    mocker.patch.object(
        deps.user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=None),
    )
    sync_role = mocker.patch.object(
        keycloak_admin,
        "sync_user_role",
        new=AsyncMock(
            side_effect=HTTPException(
                status_code=401,
                detail="Your token is stale, please log back in.",
            )
        ),
    )
    create_user = mocker.patch.object(
        deps.user_service,
        "create_user",
        new=AsyncMock(),
    )

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("keycloak-token", object())

    assert error.value.status_code == 401
    assert error.value.detail == "Your token is stale, please log back in."
    sync_role.assert_awaited_once()
    create_user.assert_awaited_once()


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
async def test_get_current_user_reconciles_stale_role_for_existing_user(mocker):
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
    sync_role = mocker.patch.object(
        keycloak_admin,
        "sync_user_role",
        new=AsyncMock(
            side_effect=HTTPException(
                status_code=401,
                detail="Your token is stale, please log back in.",
            )
        ),
    )
    update_user = mocker.patch.object(
        deps.user_service,
        "update_user",
        new=AsyncMock(),
    )

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("keycloak-token", db)

    assert error.value.status_code == 401
    assert error.value.detail == "Your token is stale, please log back in."
    sync_role.assert_awaited_once_with(db, user, ["admin"])
    update_user.assert_not_awaited()


@pytest.mark.asyncio
async def test_get_current_user_returns_500_when_keycloak_admin_fails(mocker):
    claims_without_role = {
        **CLAIMS,
        "resource_access": {"spop": {"roles": []}},
    }
    mock_valid_token(mocker, claims_without_role)
    mocker.patch.object(
        deps.user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=None),
    )
    mocker.patch.object(
        deps.user_service,
        "create_user",
        new=AsyncMock(
            return_value=SimpleNamespace(
                id=USER_ID,
                role="pending",
                is_active=True,
            )
        ),
    )
    mocker.patch.object(
        keycloak_admin,
        "sync_user_role",
        new=AsyncMock(side_effect=keycloak_admin.KeycloakAdminError("boom")),
    )

    with pytest.raises(HTTPException) as error:
        await deps.get_current_user("keycloak-token", object())

    assert error.value.status_code == 500
    assert error.value.detail == "Could not validate token."
