"""Tests for team management endpoints."""

from unittest.mock import AsyncMock

from sqlalchemy.exc import IntegrityError

from app.services import team as team_service
from app.services import user as user_service
from tests.conftest import client
from tests.factories import admin_headers


def sample_team() -> dict:
    """Return a valid team payload."""

    return {
        "name": "Maraude lundi",
        "description": "Équipe du lundi",
        "day": "monday",
    }


def test_read_teams_success(mocker):
    """GET /teams returns a list of teams."""

    teams = [
        {
            "id": 1,
            "name": "Maraude lundi",
            "description": "Équipe du lundi",
            "day": "monday",
            "members": [],
        }
    ]

    mocker.patch.object(
        team_service,
        "get_teams",
        new=AsyncMock(return_value=teams),
    )

    response = client.get(
        "/api/teams",
        headers=admin_headers(),
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Maraude lundi"
    assert response.json()[0]["day"] == "monday"


def test_read_teams_empty(mocker):
    """GET /teams returns an empty list."""

    mocker.patch.object(
        team_service,
        "get_teams",
        new=AsyncMock(return_value=[]),
    )

    response = client.get(
        "/api/teams",
        headers=admin_headers(),
    )

    assert response.status_code == 200
    assert response.json() == []


def test_read_team_success(mocker):
    """GET /teams/{id} returns a team."""

    team = {
        "id": 1,
        "name": "Maraude lundi",
        "description": "Équipe du lundi",
        "day": "monday",
        "members": [],
    }

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=team),
    )

    response = client.get(
        "/api/teams/1",
        headers=admin_headers(),
    )

    assert response.status_code == 200
    assert response.json()["id"] == 1
    assert response.json()["name"] == "Maraude lundi"


def test_read_team_not_found(mocker):
    """GET /teams/{id} returns 404 when the team does not exist."""

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=None),
    )

    response = client.get(
        "/api/teams/999",
        headers=admin_headers(),
    )

    assert response.status_code == 404


def test_create_team_success(mocker):
    """POST /teams creates a new team."""

    payload = sample_team()

    created = payload.copy()
    created.update(
        {
            "id": 1,
            "members": [],
        }
    )

    mocker.patch.object(
        team_service,
        "get_team_by_name",
        new=AsyncMock(return_value=None),
    )

    mocker.patch.object(
        team_service,
        "create_team",
        new=AsyncMock(return_value=created),
    )

    response = client.post(
        "/api/teams",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 201
    assert response.json()["name"] == payload["name"]
    assert response.json()["day"] == payload["day"]


def test_create_team_duplicate_name(mocker):
    """Creating an existing team name returns 409."""

    payload = sample_team()

    mocker.patch.object(
        team_service,
        "get_team_by_name",
        new=AsyncMock(return_value=object()),
    )

    response = client.post(
        "/api/teams",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 409


def test_create_team_duplicate_day(mocker):
    """Creating a team for an existing day returns 409."""

    payload = sample_team()

    mocker.patch.object(
        team_service,
        "get_team_by_name",
        new=AsyncMock(return_value=None),
    )

    mocker.patch.object(
        team_service,
        "create_team",
        new=AsyncMock(
            side_effect=IntegrityError(
                "duplicate day",
                {},
                Exception("duplicate day"),
            )
        ),
    )

    response = client.post(
        "/api/teams",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "Une équipe existe déjà pour ce jour."


def test_create_team_invalid_day():
    """Invalid team day returns 422."""

    payload = sample_team()
    payload["day"] = "invalid-day"

    response = client.post(
        "/api/teams",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 422


def test_update_team_success(mocker):
    """PUT /teams/{id} updates a team."""

    payload = {
        "name": "Maraude lundi modifiée",
        "description": "Nouvelle description",
        "day": "monday",
    }

    team = {
        "id": 1,
        "name": "Maraude lundi modifiée",
        "description": "Nouvelle description",
        "day": "monday",
        "members": [],
    }

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=team),
    )

    mocker.patch.object(
        team_service,
        "update_team",
        new=AsyncMock(return_value=team),
    )

    response = client.put(
        "/api/teams/1",
        json=payload,
        headers=admin_headers(),
    )

    assert response.status_code == 200
    assert response.json()["name"] == payload["name"]
    assert response.json()["description"] == payload["description"]


def test_update_team_not_found(mocker):
    """PUT /teams/{id} returns 404 when the team does not exist."""

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=None),
    )

    response = client.put(
        "/api/teams/999",
        json=sample_team(),
        headers=admin_headers(),
    )

    assert response.status_code == 404


def test_delete_team_success(mocker):
    """DELETE /teams/{id} deletes a team."""

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        team_service,
        "delete_team",
        new=AsyncMock(return_value=None),
    )

    response = client.delete(
        "/api/teams/1",
        headers=admin_headers(),
    )

    assert response.status_code == 204


def test_delete_team_not_found(mocker):
    """DELETE /teams/{id} returns 404 when the team does not exist."""

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=None),
    )

    response = client.delete(
        "/api/teams/999",
        headers=admin_headers(),
    )

    assert response.status_code == 404


def test_manager_can_read_teams(mocker, set_current_user):
    """A manager can read teams."""

    set_current_user("manager")

    mocker.patch.object(
        team_service,
        "get_teams",
        new=AsyncMock(return_value=[]),
    )

    response = client.get("/api/teams")

    assert response.status_code == 200
    assert response.json() == []


def test_manager_cannot_create_team(set_current_user):
    """A manager cannot create a team."""

    set_current_user("manager")

    response = client.post(
        "/api/teams",
        json=sample_team(),
    )

    assert response.status_code == 403


def test_manager_cannot_update_team(set_current_user):
    """A manager cannot update a team."""

    set_current_user("manager")

    response = client.put(
        "/api/teams/1",
        json=sample_team(),
    )

    assert response.status_code == 403


def test_manager_cannot_delete_team(set_current_user):
    """A manager cannot delete a team."""

    set_current_user("manager")

    response = client.delete("/api/teams/1")

    assert response.status_code == 403


def test_volunteer_cannot_read_teams(set_current_user):
    """A volunteer cannot read teams."""

    set_current_user("volunteer")

    response = client.get("/api/teams")

    assert response.status_code == 403


def test_volunteer_cannot_create_team(set_current_user):
    """A volunteer cannot create a team."""

    set_current_user("volunteer")

    response = client.post(
        "/api/teams",
        json=sample_team(),
    )

    assert response.status_code == 403


def test_volunteer_cannot_update_team(set_current_user):
    """A volunteer cannot update a team."""

    set_current_user("volunteer")

    response = client.put(
        "/api/teams/1",
        json=sample_team(),
    )

    assert response.status_code == 403


def test_volunteer_cannot_delete_team(set_current_user):
    """A volunteer cannot delete a team."""

    set_current_user("volunteer")

    response = client.delete("/api/teams/1")

    assert response.status_code == 403


def test_remove_user_from_team_success(mocker):
    """Removing a user from a team succeeds."""

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        team_service,
        "remove_user_from_team",
        new=AsyncMock(return_value=True),
    )

    response = client.delete(
        "/api/teams/1/users/2",
        headers=admin_headers(),
    )

    assert response.status_code == 204


def test_remove_user_from_team_not_assigned(mocker):
    """Removing a user who is not assigned returns 404."""

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        team_service,
        "remove_user_from_team",
        new=AsyncMock(return_value=False),
    )

    response = client.delete(
        "/api/teams/1/users/2",
        headers=admin_headers(),
    )

    assert response.status_code == 404
    assert response.json()["detail"] == (
        "L'utilisateur n'appartient pas à cette équipe."
    )


def test_manager_cannot_remove_user_from_team(set_current_user):
    """A manager cannot remove a user from a team."""

    set_current_user("manager")

    response = client.delete("/api/teams/1/users/2")

    assert response.status_code == 403


def test_volunteer_cannot_remove_user_from_team(set_current_user):
    """A volunteer cannot remove a user from a team."""

    set_current_user("volunteer")

    response = client.delete("/api/teams/1/users/2")

    assert response.status_code == 403


def test_assign_users_to_team_success(mocker):
    """Assigning multiple users to an existing team succeeds."""

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        team_service,
        "assign_users_to_team",
        new=AsyncMock(return_value=True),
    )

    response = client.post(
        "/api/teams/1/users/bulk",
        json={"user_ids": [2, 3, 4]},
        headers=admin_headers(),
    )

    assert response.status_code == 200
    assert response.json()["message"] == (
        "Utilisateurs assignés avec succès à l'équipe."
    )


def test_assign_users_to_team_team_not_found(mocker):
    """Assigning users to an unknown team returns 404."""

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=None),
    )

    response = client.post(
        "/api/teams/999/users/bulk",
        json={"user_ids": [2, 3]},
        headers=admin_headers(),
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Équipe introuvable."


def test_assign_users_to_team_user_not_found(mocker):
    """Assigning an unknown user returns 404."""

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(side_effect=[object(), None]),
    )

    response = client.post(
        "/api/teams/1/users/bulk",
        json={"user_ids": [2, 999]},
        headers=admin_headers(),
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Utilisateur 999 introuvable."


def test_assign_users_to_team_duplicate(mocker):
    """Assigning an already assigned user returns 409."""

    mocker.patch.object(
        team_service,
        "get_team_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        user_service,
        "get_user_by_id",
        new=AsyncMock(return_value=object()),
    )

    mocker.patch.object(
        team_service,
        "assign_users_to_team",
        new=AsyncMock(return_value=False),
    )

    response = client.post(
        "/api/teams/1/users/bulk",
        json={"user_ids": [2, 3]},
        headers=admin_headers(),
    )

    assert response.status_code == 409
    assert response.json()["detail"] == (
        "Un ou plusieurs utilisateurs appartiennent déjà à cette équipe."
    )


def test_assign_users_to_team_empty_list():
    """An empty user list returns 422."""

    response = client.post(
        "/api/teams/1/users/bulk",
        json={"user_ids": []},
        headers=admin_headers(),
    )

    assert response.status_code == 422


def test_manager_cannot_assign_users_to_team(set_current_user):
    """A manager cannot assign users to a team."""

    set_current_user("manager")

    response = client.post(
        "/api/teams/1/users/bulk",
        json={"user_ids": [2, 3]},
    )

    assert response.status_code == 403


def test_volunteer_cannot_assign_users_to_team(set_current_user):
    """A volunteer cannot assign users to a team."""

    set_current_user("volunteer")

    response = client.post(
        "/api/teams/1/users/bulk",
        json={"user_ids": [2, 3]},
    )

    assert response.status_code == 403
