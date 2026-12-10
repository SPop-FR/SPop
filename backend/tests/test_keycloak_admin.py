from types import SimpleNamespace
from unittest.mock import AsyncMock
from uuid import UUID

import pytest
from keycloak.exceptions import KeycloakError
from pydantic import SecretStr

from app.core.config import settings
from app.core.enums import UserRole
from app.services import keycloak_admin

USER_ID = UUID("00000000-0000-0000-0000-000000000001")
CLIENT_UUID = "spop-client-uuid"
OLD_ROLE = {"id": "volunteer-id", "name": "role:volunteer"}
NEW_ROLE = {"id": "admin-id", "name": "role:admin", "clientRole": True}


def configured_admin(mocker, fake_admin):
    mocker.patch.object(keycloak_admin, "_admin_client_instance", None)
    mocker.patch.object(settings, "KEYCLOAK_ADMIN_CLIENT_ID", "spop-api")
    mocker.patch.object(settings, "KEYCLOAK_CLIENT_UUID", CLIENT_UUID)
    mocker.patch.object(
        settings,
        "KEYCLOAK_ADMIN_CLIENT_SECRET",
        SecretStr("test-secret"),
    )
    return mocker.patch.object(
        keycloak_admin,
        "KeycloakAdmin",
        return_value=fake_admin,
    )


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
    create_admin = configured_admin(mocker, admin)

    previous = await keycloak_admin.replace_user_role(USER_ID, UserRole.ADMIN)

    assert previous == [OLD_ROLE]
    admin.a_get_client_roles_of_user.assert_awaited_once_with(str(USER_ID), CLIENT_UUID)
    admin.a_get_client_role.assert_awaited_once_with(CLIENT_UUID, "role:admin")
    admin.a_delete_client_roles_of_user.assert_awaited_once_with(
        str(USER_ID), CLIENT_UUID, [OLD_ROLE]
    )
    admin.a_assign_client_role.assert_awaited_once_with(
        str(USER_ID), CLIENT_UUID, [NEW_ROLE]
    )
    create_admin.assert_called_once_with(
        server_url="http://localhost:8080/",
        realm_name=settings.KEYCLOAK_REALM,
        client_id="spop-api",
        client_secret_key="test-secret",
        grant_type="client_credentials",
        timeout=10,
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
        await keycloak_admin.replace_user_role(USER_ID, UserRole.ADMIN)

    assert admin.a_delete_client_roles_of_user.await_count == 1
    assert admin.a_assign_client_role.await_args_list[0].args[2] == [NEW_ROLE]
    assert admin.a_assign_client_role.await_args_list[1].args[2] == [OLD_ROLE]


@pytest.mark.asyncio
async def test_replace_user_role_requires_service_account_configuration(mocker):
    mocker.patch.object(settings, "KEYCLOAK_CLIENT_UUID", None)
    mocker.patch.object(settings, "KEYCLOAK_ADMIN_CLIENT_ID", None)
    mocker.patch.object(settings, "KEYCLOAK_ADMIN_CLIENT_SECRET", None)
    create_admin = mocker.patch.object(keycloak_admin, "KeycloakAdmin")

    with pytest.raises(keycloak_admin.KeycloakAdminNotConfigured):
        await keycloak_admin.replace_user_role(USER_ID, UserRole.ADMIN)

    create_admin.assert_not_called()
