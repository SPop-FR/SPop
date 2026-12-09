from unittest.mock import AsyncMock

from app.services import user as user_service
from tests.conftest import UUID_1, UUID_2, UUID_3, UUID_999, client
from tests.factories import admin_headers, sample_user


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


def test_create_user_success(mocker):
    """POST /users creates a new user."""

    payload = sample_user()

    created = payload.copy()
    created.update(
        {
            "id": UUID_1,
            "is_active": True,
            "picture_path": None,
        }
    )
    created.pop("password")

    mocker.patch.object(
        user_service,
        "get_user_by_email",
        new=AsyncMock(return_value=None),
    )

    mocker.patch.object(
        user_service,
        "create_user",
        new=AsyncMock(return_value=created),
    )

    response = client.post(
        "/api/users",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 201
    assert response.json()["email"] == payload["email"]


def test_create_user_duplicate_email(mocker):
    """Creating an existing email returns 409."""

    payload = sample_user()

    mocker.patch.object(
        user_service,
        "get_user_by_email",
        new=AsyncMock(return_value=object()),
    )

    response = client.post("/api/users", json=payload, headers=admin_headers())

    assert response.status_code == 409


def test_create_user_invalid_email():
    """Invalid email -> 422."""

    payload = sample_user()
    payload["email"] = "abc"

    response = client.post("/api/users", json=payload, headers=admin_headers())

    assert response.status_code == 422


def test_create_user_short_password():
    """Password too short -> 422."""

    payload = sample_user()
    payload["password"] = "123"

    response = client.post("/api/users", json=payload, headers=admin_headers())

    assert response.status_code == 422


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


def test_manager_cannot_create_user(set_current_user):
    """A manager cannot create users."""

    set_current_user("manager")

    response = client.post(
        "/api/users",
        json=sample_user(),
    )

    assert response.status_code == 403


def test_manager_cannot_update_user(set_current_user):
    """A manager cannot update users."""

    set_current_user("manager")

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


def test_volunteer_cannot_create_user(set_current_user):
    """A volunteer cannot create users."""

    set_current_user("volunteer")

    response = client.post(
        "/api/users",
        json=sample_user(),
    )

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
