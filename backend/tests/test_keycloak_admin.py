from types import SimpleNamespace
from unittest.mock import AsyncMock
from uuid import UUID

import pytest
from keycloak.exceptions import KeycloakError
from pydantic import SecretStr

from app.core.config import settings
from app.services import keycloak_admin

USER_ID = UUID("00000000-0000-0000-0000-000000000001")
CLIENT_UUID = "spop-client-uuid"
OLD_ROLE = {"id": "volunteer-id", "name": "role:volunteer"}
NEW_ROLE = {"id": "admin-id", "name": "role:admin", "clientRole": True}


@pytest.mark.asyncio
async def test_get_application_roles_returns_names_without_prefix_or_labels(mocker):
    admin = SimpleNamespace(
        a_get_client_roles=AsyncMock(
            return_value=[
                {"name": "role:volunteer", "description": "Bénévole"},
                {"name": "profile:view", "description": "Profil"},
                {"name": "role:admin", "description": "Administrateur"},
            ]
        )
    )
    mocker.patch.object(keycloak_admin, "_admin_client", admin)
    mocker.patch.object(settings, "KEYCLOAK_CLIENT_UUID", CLIENT_UUID)
    mocker.patch.object(settings, "KEYCLOAK_ADMIN_CLIENT_ID", "spop-api")
    mocker.patch.object(
        settings,
        "KEYCLOAK_ADMIN_CLIENT_SECRET",
        SecretStr("test-secret"),
    )

    roles = await keycloak_admin.get_application_roles_names()

    assert roles == ["admin", "volunteer"]
    admin.a_get_client_roles.assert_awaited_once_with(
        CLIENT_UUID,
        brief_representation=False,
    )


@pytest.mark.asyncio
async def test_get_application_roles_resolves_client_uuid_when_unset(mocker):
    admin = SimpleNamespace(
        a_get_client_id=AsyncMock(return_value=CLIENT_UUID),
        a_get_client_roles=AsyncMock(return_value=[OLD_ROLE]),
    )
    mocker.patch.object(keycloak_admin, "_admin_client", admin)
    mocker.patch.object(settings, "KEYCLOAK_CLIENT_UUID", "")
    mocker.patch.object(settings, "KEYCLOAK_CLIENT_ID", "spop")

    assert await keycloak_admin.get_application_roles_names() == ["volunteer"]
    admin.a_get_client_id.assert_awaited_once_with("spop")
    admin.a_get_client_roles.assert_awaited_once_with(
        CLIENT_UUID, brief_representation=False
    )


def configured_admin(mocker, fake_admin):
    mocker.patch.object(settings, "KEYCLOAK_ADMIN_CLIENT_ID", "spop-api")
    mocker.patch.object(settings, "KEYCLOAK_CLIENT_UUID", CLIENT_UUID)
    mocker.patch.object(
        settings,
        "KEYCLOAK_ADMIN_CLIENT_SECRET",
        SecretStr("test-secret"),
    )
    return mocker.patch.object(keycloak_admin, "_admin_client", fake_admin)


@pytest.mark.asyncio
async def test_replace_user_role_uses_python_keycloak_role_methods(mocker):
    admin = SimpleNamespace(
        connection=SimpleNamespace(aclose=AsyncMock()),
        a_get_client_roles_of_user=AsyncMock(
            return_value=[OLD_ROLE, {"id": "permission-id", "name": "read_maraudes"}]
        ),
        a_get_client_role=AsyncMock(return_value=NEW_ROLE),
        a_delete_client_roles_of_user=AsyncMock(),
        a_assign_client_role=AsyncMock(),
    )
    configured_admin(mocker, admin)

    previous = await keycloak_admin.replace_user_role(USER_ID, "admin")

    assert previous == [OLD_ROLE]
    admin.a_get_client_roles_of_user.assert_awaited_once_with(str(USER_ID), CLIENT_UUID)
    admin.a_get_client_role.assert_awaited_once_with(CLIENT_UUID, "role:admin")
    admin.a_delete_client_roles_of_user.assert_awaited_once_with(
        str(USER_ID), CLIENT_UUID, [OLD_ROLE]
    )
    admin.a_assign_client_role.assert_awaited_once_with(
        str(USER_ID), CLIENT_UUID, [NEW_ROLE]
    )


@pytest.mark.asyncio
async def test_replace_user_role_restores_previous_role_when_assignment_fails(mocker):
    admin = SimpleNamespace(
        connection=SimpleNamespace(aclose=AsyncMock()),
        a_get_client_roles_of_user=AsyncMock(side_effect=[[OLD_ROLE], []]),
        a_get_client_role=AsyncMock(return_value=NEW_ROLE),
        a_delete_client_roles_of_user=AsyncMock(),
        a_assign_client_role=AsyncMock(
            side_effect=[KeycloakError("assignment failed"), None]
        ),
    )
    configured_admin(mocker, admin)

    with pytest.raises(keycloak_admin.KeycloakAdminError):
        await keycloak_admin.replace_user_role(USER_ID, "admin")

    assert admin.a_delete_client_roles_of_user.await_count == 1
    assert admin.a_assign_client_role.await_args_list[0].args[2] == [NEW_ROLE]
    assert admin.a_assign_client_role.await_args_list[1].args[2] == [OLD_ROLE]


@pytest.mark.asyncio
async def test_sync_user_role_skips_keycloak_when_token_and_database_match(mocker):
    user = SimpleNamespace(id=USER_ID, role="volunteer")
    admin = SimpleNamespace(
        a_get_client_roles_of_user=AsyncMock(),
        a_get_client_roles=AsyncMock(),
    )
    configured_admin(mocker, admin)

    result = await keycloak_admin.sync_user_role(
        db=object(),
        user=user,
        token_roles=["volunteer"],
    )

    assert result is user
    admin.a_get_client_roles_of_user.assert_not_awaited()
    admin.a_get_client_roles.assert_not_awaited()


@pytest.mark.asyncio
async def test_get_application_roles_uses_configured_prefix(mocker):
    admin = SimpleNamespace(
        a_get_client_roles=AsyncMock(
            return_value=[
                {"name": ":rolevolunteer"},
                {"name": ":role"},
                {"name": "role:ignored"},
                {"name": ":roleadmin"},
            ]
        )
    )
    configured_admin(mocker, admin)
    mocker.patch.object(settings, "KEYCLOAK_ROLE_PREFIX", ":role")

    roles = await keycloak_admin.get_application_roles_names()

    assert roles == ["admin", "volunteer"]


def test_get_default_role_returns_unprefixed_role_name():
    roles = [
        {"name": "role:admin", "attributes": {"default": ["false"]}},
        {"name": "role:volunteer", "attributes": {"default": ["True"]}},
    ]

    assert keycloak_admin._default_role(roles) == "volunteer"


@pytest.mark.parametrize(
    "client_roles",
    [
        [{"name": "role:volunteer", "attributes": {"default": ["false"]}}],
        [
            {"name": "role:volunteer", "attributes": {"default": ["true"]}},
            {"name": "role:manager", "attributes": {"default": ["true"]}},
        ],
    ],
)
def test_get_default_role_requires_exactly_one_default_role(client_roles):
    with pytest.raises(keycloak_admin.KeycloakAdminError):
        keycloak_admin._default_role(client_roles)
