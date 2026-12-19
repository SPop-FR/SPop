from unittest.mock import AsyncMock

from fastapi.testclient import TestClient

from app.main import app
from app.services import keycloak_admin


def test_app_startup_does_not_load_application_roles(mocker):
    load_roles = mocker.patch.object(
        keycloak_admin,
        "get_application_roles_names",
        new=AsyncMock(return_value=[]),
    )

    with TestClient(app):
        pass

    load_roles.assert_not_awaited()
