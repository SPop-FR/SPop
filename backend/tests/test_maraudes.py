"""Tests for maraude management endpoints."""

from unittest.mock import AsyncMock
from uuid import UUID

from app.services import maraude as maraude_service
from tests.conftest import UUID_1, UUID_2, UUID_3, UUID_4, client
from tests.factories import admin_headers


def sample_maraude() -> dict:
    """Return a valid maraude payload."""

    return {
        "team_id": UUID_1,
        "route_id": UUID_2,
        "planned_date": "2026-09-15",
        "brief_notes": "Attention au nouveau point de distribution.",
        "participant_ids": [UUID_3, UUID_4],
    }


def sample_maraude_response() -> dict:
    """Return a sample maraude response."""

    return {
        "id": UUID_1,
        "team_id": UUID_1,
        "route_id": UUID_2,
        "planned_date": "2026-09-15",
        "brief_notes": "Attention au nouveau point de distribution.",
        "participants": [
            {
                "user_id": UUID_3,
                "is_leader": False,
            },
            {
                "user_id": UUID_4,
                "is_leader": False,
            },
        ],
    }


def test_read_maraudes_success(mocker):
    """GET /maraudes returns a list of maraudes."""

    maraudes = [sample_maraude_response()]

    mocker.patch.object(
        maraude_service,
        "get_maraudes",
        new=AsyncMock(return_value=maraudes),
    )

    response = client.get(
        "/api/maraudes",
        headers=admin_headers(),
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == UUID_1
    assert response.json()[0]["team_id"] == UUID_1


def test_read_maraudes_empty(mocker):
    """GET /maraudes returns an empty list."""

    mocker.patch.object(
        maraude_service,
        "get_maraudes",
        new=AsyncMock(return_value=[]),
    )

    response = client.get(
        "/api/maraudes",
        headers=admin_headers(),
    )

    assert response.status_code == 200
    assert response.json() == []


def test_create_maraude_success(mocker):
    """POST /maraudes creates a maraude with multiple participants."""

    payload = sample_maraude()
    created = sample_maraude_response()

    mocker.patch.object(
        maraude_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        maraude_service,
        "get_route_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        maraude_service,
        "get_users_by_ids",
        new=AsyncMock(
            return_value=[
                type("User", (), {"id": UUID(UUID_3)})(),
                type("User", (), {"id": UUID(UUID_4)})(),
            ]
        ),
    )

    mocker.patch.object(
        maraude_service,
        "create_maraude",
        new=AsyncMock(return_value=created),
    )

    response = client.post(
        "/api/maraudes",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 201
    assert response.json()["id"] == UUID_1
    assert response.json()["team_id"] == payload["team_id"]
    assert response.json()["planned_date"] == payload["planned_date"]
    assert len(response.json()["participants"]) == 2


def test_create_maraude_without_route(mocker):
    """A maraude can be created without a route."""

    payload = sample_maraude()
    payload["route_id"] = None

    created = sample_maraude_response()
    created["route_id"] = None

    mocker.patch.object(
        maraude_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        maraude_service,
        "get_users_by_ids",
        new=AsyncMock(
            return_value=[
                type("User", (), {"id": UUID(UUID_3)})(),
                type("User", (), {"id": UUID(UUID_4)})(),
            ]
        ),
    )

    mocker.patch.object(
        maraude_service,
        "create_maraude",
        new=AsyncMock(return_value=created),
    )

    response = client.post(
        "/api/maraudes",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 201
    assert response.json()["route_id"] is None


def test_create_maraude_team_not_found(mocker):
    """Creating a maraude for an unknown team returns 404."""

    mocker.patch.object(
        maraude_service,
        "get_team_by_id",
        new=AsyncMock(return_value=None),
    )

    response = client.post(
        "/api/maraudes",
        json=sample_maraude(),
        headers=admin_headers(),
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Équipe introuvable."


def test_create_maraude_route_not_found(mocker):
    """Creating a maraude with an unknown route returns 404."""

    mocker.patch.object(
        maraude_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        maraude_service,
        "get_route_by_id",
        new=AsyncMock(return_value=None),
    )

    response = client.post(
        "/api/maraudes",
        json=sample_maraude(),
        headers=admin_headers(),
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Parcours introuvable."


def test_create_maraude_user_not_found(mocker):
    """Creating a maraude with an unknown participant returns 404."""

    mocker.patch.object(
        maraude_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        maraude_service,
        "get_route_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        maraude_service,
        "get_users_by_ids",
        new=AsyncMock(
            return_value=[
                type("User", (), {"id": UUID(UUID_3)})(),
            ]
        ),
    )

    response = client.post(
        "/api/maraudes",
        json=sample_maraude(),
        headers=admin_headers(),
    )

    assert response.status_code == 404
    assert response.json()["detail"] == (
        f"Un ou plusieurs utilisateurs sont introuvables : ['{UUID_4}']."
    )


def test_create_maraude_empty_participants(mocker):
    """A maraude can be created without participants."""

    payload = sample_maraude()
    payload["participant_ids"] = []

    created = sample_maraude_response()
    created["participants"] = []

    mocker.patch.object(
        maraude_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        maraude_service,
        "get_route_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        maraude_service,
        "get_users_by_ids",
        new=AsyncMock(return_value=[]),
    )

    mocker.patch.object(
        maraude_service,
        "create_maraude",
        new=AsyncMock(return_value=created),
    )

    response = client.post(
        "/api/maraudes",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 201
    assert response.json()["participants"] == []


def test_create_maraude_invalid_team_id():
    """An invalid team ID returns 422."""

    payload = sample_maraude()
    payload["team_id"] = 0

    response = client.post(
        "/api/maraudes",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 422


def test_create_maraude_invalid_route_id():
    """An invalid route ID returns 422."""

    payload = sample_maraude()
    payload["route_id"] = 0

    response = client.post(
        "/api/maraudes",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 422


def test_create_maraude_missing_date():
    """A missing planned date returns 422."""

    payload = sample_maraude()
    del payload["planned_date"]

    response = client.post(
        "/api/maraudes",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 422


def test_manager_can_read_maraudes(mocker, set_current_user):
    """A manager can read maraudes."""

    set_current_user("manager")

    mocker.patch.object(
        maraude_service,
        "get_maraudes",
        new=AsyncMock(return_value=[]),
    )

    response = client.get("/api/maraudes")

    assert response.status_code == 200
    assert response.json() == []


def test_manager_can_create_maraude(mocker, set_current_user):
    """A manager can create a maraude."""

    set_current_user("manager")

    payload = sample_maraude()
    created = sample_maraude_response()

    mocker.patch.object(
        maraude_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        maraude_service,
        "get_route_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        maraude_service,
        "get_users_by_ids",
        new=AsyncMock(return_value=[]),
    )

    payload["participant_ids"] = []

    mocker.patch.object(
        maraude_service,
        "create_maraude",
        new=AsyncMock(return_value=created),
    )

    response = client.post(
        "/api/maraudes",
        json=payload,
    )

    assert response.status_code == 201


def test_volunteer_can_read_maraudes(mocker, set_current_user):
    """A volunteer can read maraudes."""

    set_current_user("volunteer")

    mocker.patch.object(
        maraude_service,
        "get_maraudes",
        new=AsyncMock(return_value=[]),
    )

    response = client.get("/api/maraudes")

    assert response.status_code == 200
    assert response.json() == []


def test_volunteer_cannot_create_maraude(set_current_user):
    """A volunteer cannot create a maraude."""

    set_current_user("volunteer")

    response = client.post(
        "/api/maraudes",
        json=sample_maraude(),
    )

    assert response.status_code == 403
