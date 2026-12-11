from typing import ClassVar

import pytest
from fastapi.testclient import TestClient

from app.core.deps import get_current_user
from app.main import app

UUID_1 = "00000000-0000-0000-0000-000000000001"
UUID_2 = "00000000-0000-0000-0000-000000000002"
UUID_3 = "00000000-0000-0000-0000-000000000003"
UUID_4 = "00000000-0000-0000-0000-000000000004"
UUID_999 = "00000000-0000-0000-0000-000000000999"


class FakeAdmin:
    """Fake admin user for testing purposes."""

    id = UUID_1
    email = "admin@test.fr"
    role = "admin"
    is_active = True
    first_name = "Admin"
    last_name = "Test"
    has_driving_license = True
    picture_path = None
    permissions: ClassVar[list[str]] = [
        "create_user",
        "read_users",
        "update_user",
        "delete_user",
        "read_teams",
        "manage_teams",
        "read_maraudes",
        "manage_maraudes",
        "read_beneficiaries",
        "manage_beneficiaries",
    ]


class FakeManager:
    """Fake manager user for testing purposes."""

    id = UUID_2
    email = "manager@test.fr"
    role = "manager"
    is_active = True
    first_name = "Manager"
    last_name = "Test"
    has_driving_license = True
    picture_path = None
    permissions: ClassVar[list[str]] = [
        "read_users",
        "read_teams",
        "read_maraudes",
        "manage_maraudes",
        "read_beneficiaries",
        "manage_beneficiaries",
    ]


class FakeVolunteer:
    """Fake volunteer user for testing purposes."""

    id = UUID_3
    email = "volunteer@test.fr"
    role = "volunteer"
    is_active = True
    first_name = "Volunteer"
    last_name = "Test"
    has_driving_license = False
    picture_path = None
    permissions: ClassVar[list[str]] = ["read_maraudes", "read_beneficiaries"]


async def override_current_user():
    """Override the current user dependency to return a fake admin user."""
    return FakeAdmin()


app.dependency_overrides[get_current_user] = override_current_user


@pytest.fixture
def set_current_user():
    """Override the current user role for a test."""

    def _set_current_user(role: str):
        users = {
            "admin": FakeAdmin,
            "manager": FakeManager,
            "volunteer": FakeVolunteer,
        }

        user_class = users[role]

        async def override():
            return user_class()

        app.dependency_overrides[get_current_user] = override

    yield _set_current_user

    app.dependency_overrides[get_current_user] = override_current_user


client = TestClient(app)
