from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from app.services import keycloak_admin
from app.services import user as user_service
from tests.conftest import UUID_1, UUID_2, UUID_3, UUID_999, client
from tests.factories import admin_headers


@pytest.fixture(autouse=True)
def mock_roles(mocker):
    mocker.patch.object(
        keycloak_admin,
        "get_application_roles",
        new=AsyncMock(return_value=["admin", "manager", "volunteer"]),
    )


def test_read_users_success(mocker):
    """GET /users returns a list of users."""

    users = [
        {
            "id": UUID_1,
            "email": "john@example.com",
            "first_name": "John",
            "last_name": "Doe",
            "role": "volunteer",
            "is_active": True,
            "has_driving_license": True,
            "picture_path": None,
        }
    ]

    mocker.patch.object(
        user_service,
        "get_users",
        new=AsyncMock(return_value=users),
    )

    response = client.get(
        "/api/users",
        headers=admin_headers(),
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["email"] == "john@example.com"


def test_read_users_empty(mocker):
    """GET /users returns an empty list."""

    mocker.patch.object(
        user_service,
        "get_users",
        new=AsyncMock(return_value=[]),
    )

    response = client.get(
        "/api/users",
        headers=admin_headers(),
    )

    assert response.status_code == 200
    assert response.json() == []


def test_read_user_roles_returns_keycloak_names_without_prefix_or_labels():
    fetch_roles = keycloak_admin.get_application_roles
    for _ in range(2):
        response = client.get(
            "/api/users/roles",
            headers=admin_headers(),
        )

    assert response.status_code == 200
    assert response.json() == ["admin", "manager", "volunteer"]
    assert fetch_roles.await_count == 2


def test_read_user_roles_returns_gateway_error_when_keycloak_fails():
    keycloak_admin.get_application_roles.side_effect = (
        keycloak_admin.KeycloakAdminError("internal details")
    )

    response = client.get(
        "/api/users/roles",
        headers=admin_headers(),
    )

    assert response.status_code == 502
    assert response.json() == {"detail": "Could not load roles from Keycloak."}
    assert "internal details" not in response.text


def test_update_user_rejects_role_outside_keycloak_catalog(mocker):
    user = SimpleNamespace(
        id=UUID_1,
        email="user@example.com",
        role="volunteer",
        is_active=True,
    )
    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=user),
    )
    mocker.patch.object(
        user_service,
        "get_user_by_email",
        new=AsyncMock(return_value=None),
    )
    response = client.put(
        f"/api/users/{UUID_1}",
        json={
            "email": "updated@example.com",
            "first_name": "Updated",
            "last_name": "Example",
            "role": "unknown",
            "is_active": True,
            "has_driving_license": False,
        },
    )

    assert response.status_code == 422
    assert response.json()["detail"] == "Invalid role specified."
    keycloak_admin.get_application_roles.assert_awaited_once()


def test_read_current_user_success(set_current_user):
    """GET /users/me returns the authenticated admin user."""

    set_current_user("admin")

    response = client.get("/api/users/me")

    assert response.status_code == 200
    assert response.json()["id"] == UUID_1
    assert response.json()["email"] == "admin@test.fr"
    assert response.json()["role"] == "admin"


def test_manager_can_read_current_user(set_current_user):
    """A manager can read their own user profile."""

    set_current_user("manager")

    response = client.get("/api/users/me")

    assert response.status_code == 200
    assert response.json()["id"] == UUID_2
    assert response.json()["email"] == "manager@test.fr"
    assert response.json()["role"] == "manager"


def test_volunteer_can_read_current_user(set_current_user):
    """A volunteer can read their own user profile."""

    set_current_user("volunteer")

    response = client.get("/api/users/me")

    assert response.status_code == 200
    assert response.json()["id"] == UUID_3
    assert response.json()["email"] == "volunteer@test.fr"
    assert response.json()["role"] == "volunteer"


def test_delete_user_success(mocker):
    """DELETE /users/{id}."""

    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        user_service,
        "delete_user",
        new=AsyncMock(return_value=None),
    )

    response = client.delete(f"/api/users/{UUID_1}")

    assert response.status_code == 204


def test_delete_user_not_found(mocker):
    """Deleting an unknown user returns 404."""

    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=None),
    )

    response = client.delete(f"/api/users/{UUID_999}")

    assert response.status_code == 404


def test_update_user_changes_keycloak_role_before_local_mirror(mocker):
    user = SimpleNamespace(
        id=UUID_1,
        email="user@example.com",
        role="volunteer",
        first_name="User",
        last_name="Example",
        is_active=True,
        has_driving_license=False,
        picture_path=None,
        created_at=None,
        teams=[],
    )
    updated_user = SimpleNamespace(
        **{
            **user.__dict__,
            "role": "manager",
            "email": "updated@example.com",
            "first_name": "Updated",
        }
    )
    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=user),
    )
    mocker.patch.object(
        user_service,
        "get_user_by_email",
        new=AsyncMock(return_value=None),
    )
    replace_role = mocker.patch.object(
        keycloak_admin,
        "replace_user_role",
        new=AsyncMock(return_value=[{"id": "volunteer", "name": "role:volunteer"}]),
    )
    update_user = mocker.patch.object(
        user_service,
        "update_user",
        new=AsyncMock(return_value=updated_user),
    )

    response = client.put(
        f"/api/users/{UUID_1}",
        json={
            "email": "updated@example.com",
            "first_name": "Updated",
            "last_name": "Example",
            "role": "manager",
            "is_active": True,
            "has_driving_license": False,
        },
    )

    assert response.status_code == 200
    assert response.json()["role"] == "manager"
    keycloak_admin.get_application_roles.assert_awaited_once()
    replace_role.assert_awaited_once_with(
        user_id=user.id,
        role="manager",
    )
    assert update_user.await_args.kwargs["user_in"].role == "manager"


def test_update_user_does_not_change_local_role_when_keycloak_fails(mocker):
    user = SimpleNamespace(
        id=UUID_1,
        email="user@example.com",
        role="volunteer",
        first_name="User",
        last_name="Example",
        is_active=True,
        has_driving_license=False,
        picture_path=None,
        created_at=None,
        teams=[],
    )
    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=user),
    )
    mocker.patch.object(
        user_service,
        "get_user_by_email",
        new=AsyncMock(return_value=None),
    )
    mocker.patch.object(
        keycloak_admin,
        "replace_user_role",
        new=AsyncMock(
            side_effect=keycloak_admin.KeycloakAdminError(
                "Could not resolve internal role_name role:manager"
            )
        ),
    )
    update_user = mocker.patch.object(
        user_service,
        "update_user",
        new=AsyncMock(),
    )

    response = client.put(
        f"/api/users/{UUID_1}",
        json={
            "email": "updated@example.com",
            "first_name": "Updated",
            "last_name": "Example",
            "role": "manager",
            "is_active": True,
            "has_driving_license": False,
        },
    )

    assert response.status_code == 502
    assert "KEYCLOAK_CLIENT_UUID" not in response.text
    assert "role_name" not in response.text
    assert "role:manager" not in response.text
    assert response.json() == {"detail": "Could not update the user's Keycloak role."}
    update_user.assert_not_awaited()


def test_update_user_returns_generic_error_when_keycloak_role_update_fails(mocker):
    user = SimpleNamespace(
        id=UUID_1,
        email="user@example.com",
        role="volunteer",
        first_name="User",
        last_name="Example",
        is_active=True,
        has_driving_license=False,
        picture_path=None,
        created_at=None,
        teams=[],
    )
    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=user),
    )
    mocker.patch.object(
        user_service,
        "get_user_by_email",
        new=AsyncMock(return_value=None),
    )
    mocker.patch.object(
        keycloak_admin,
        "replace_user_role",
        new=AsyncMock(
            side_effect=keycloak_admin.KeycloakAdminError(
                "internal configuration details"
            )
        ),
    )

    response = client.put(
        f"/api/users/{UUID_1}",
        json={
            "email": "updated@example.com",
            "first_name": "Updated",
            "last_name": "Example",
            "role": "manager",
            "is_active": True,
            "has_driving_license": False,
        },
    )

    assert response.status_code == 502
    assert response.json() == {"detail": "Could not update the user's Keycloak role."}
    assert "internal configuration details" not in response.text


def test_update_user_skips_keycloak_when_role_is_unchanged(mocker):
    user = SimpleNamespace(
        id=UUID_1,
        email="user@example.com",
        role="volunteer",
        first_name="User",
        last_name="Example",
        is_active=True,
        has_driving_license=False,
        picture_path=None,
        created_at=None,
        teams=[],
    )
    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=user),
    )
    mocker.patch.object(
        user_service,
        "get_user_by_email",
        new=AsyncMock(return_value=None),
    )
    replace_role = mocker.patch.object(
        keycloak_admin,
        "replace_user_role",
        new=AsyncMock(),
    )
    mocker.patch.object(
        user_service,
        "update_user",
        new=AsyncMock(return_value=user),
    )

    response = client.put(
        f"/api/users/{UUID_1}",
        json={
            "email": "user@example.com",
            "first_name": "User",
            "last_name": "Example",
            "role": "volunteer",
            "is_active": True,
            "has_driving_license": False,
        },
    )

    assert response.status_code == 200
    keycloak_admin.get_application_roles.assert_not_awaited()
    replace_role.assert_not_awaited()


def test_manager_can_read_users(mocker, set_current_user):
    """A manager can read users."""

    set_current_user("manager")

    mocker.patch.object(
        user_service,
        "get_users",
        new=AsyncMock(return_value=[]),
    )

    response = client.get("/api/users")

    assert response.status_code == 200
    assert response.json() == []


def test_manager_cannot_update_user(mocker, set_current_user):
    """A manager cannot update users."""

    set_current_user("manager")
    replace_role = mocker.patch.object(
        keycloak_admin,
        "replace_user_role",
        new=AsyncMock(),
    )

    response = client.put(
        f"/api/users/{UUID_1}",
        json={
            "email": "updated@example.com",
            "first_name": "Updated",
            "last_name": "User",
            "role": "volunteer",
            "is_active": True,
            "has_driving_license": False,
        },
    )

    assert response.status_code == 403
    assert "KEYCLOAK_CLIENT_UUID" not in response.text
    replace_role.assert_not_awaited()


def test_manager_cannot_delete_user(set_current_user):
    """A manager cannot delete users."""

    set_current_user("manager")

    response = client.delete(f"/api/users/{UUID_1}")

    assert response.status_code == 403


def test_volunteer_cannot_read_users(set_current_user):
    """A volunteer cannot read users."""

    set_current_user("volunteer")

    response = client.get("/api/users")

    assert response.status_code == 403


def test_volunteer_cannot_update_user(set_current_user):
    """A volunteer cannot update users."""

    set_current_user("volunteer")

    response = client.put(
        f"/api/users/{UUID_1}",
        json={
            "email": "updated@example.com",
            "first_name": "Updated",
            "last_name": "User",
            "role": "volunteer",
            "is_active": True,
            "has_driving_license": False,
        },
    )

    assert response.status_code == 403


def test_volunteer_cannot_delete_user(set_current_user):
    """A volunteer cannot delete users."""

    set_current_user("volunteer")

    response = client.delete(f"/api/users/{UUID_1}")

    assert response.status_code == 403
