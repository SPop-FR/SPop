import pytest
from fastapi.testclient import TestClient

from app.core.deps import get_current_user
from app.main import app


class FakeAdmin:
    """Fake admin user for testing purposes."""

    id = 1
    email = "admin@test.fr"
    role = "admin"
    is_active = True
    first_name = "Admin"
    last_name = "Test"
    has_driving_license = True
    picture_path = None


class FakeManager:
    """Fake manager user for testing purposes."""

    id = 2
    email = "manager@test.fr"
    role = "manager"
    is_active = True
    first_name = "Manager"
    last_name = "Test"
    has_driving_license = True
    picture_path = None


class FakeVolunteer:
    """Fake volunteer user for testing purposes."""

    id = 3
    email = "volunteer@test.fr"
    role = "volunteer"
    is_active = True
    first_name = "Volunteer"
    last_name = "Test"
    has_driving_license = False
    picture_path = None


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
