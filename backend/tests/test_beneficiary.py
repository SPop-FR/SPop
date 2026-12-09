from unittest.mock import AsyncMock

from app.core.enums import (
    AgeRange,
    AlertLevel,
    BeneficiaryStatus,
    Gender,
)
from app.services import beneficiary as beneficiary_service
from tests.conftest import UUID_1, UUID_999, client


def sample_beneficiary():
    """Return a sample beneficiary dictionary for testing."""
    return {
        "firstname": "Jean",
        "lastname": "Dupont",
        "age_range": AgeRange.FROM_41_TO_60.value,
        "gender": Gender.MALE.value,
        "usual_location": "Paris",
        "physical_description": "Description test",
        "alert_flag": AlertLevel.LOW.value,
    }


def beneficiary_response():
    """Return a sample beneficiary response."""
    return {
        "id": UUID_1,
        "firstname": "Jean",
        "lastname": "Dupont",
        "age_range": AgeRange.FROM_41_TO_60.value,
        "gender": Gender.MALE.value,
        "usual_location": "Paris",
        "physical_description": "Description test",
        "alert_flag": AlertLevel.LOW.value,
        "status": BeneficiaryStatus.ACTIVE.value,
        "created_at": "2026-09-10T10:00:00Z",
        "created_by": UUID_1,
        "updated_at": None,
        "updated_by": None,
    }


def test_read_beneficiaries_success(mocker):
    """GET /beneficiaries returns a list of beneficiaries."""

    beneficiaries = [beneficiary_response()]

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiaries",
        new=AsyncMock(return_value=beneficiaries),
    )

    response = client.get("/api/beneficiaries")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["firstname"] == "Jean"
    assert response.json()[0]["age_range"] == AgeRange.FROM_41_TO_60.value
    assert response.json()[0]["gender"] == Gender.MALE.value


def test_read_beneficiaries_empty(mocker):
    """GET /beneficiaries returns an empty list."""

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiaries",
        new=AsyncMock(return_value=[]),
    )

    response = client.get("/api/beneficiaries")

    assert response.status_code == 200
    assert response.json() == []


def test_create_beneficiary_success(mocker):
    """POST /beneficiaries creates a beneficiary."""

    payload = sample_beneficiary()
    created = beneficiary_response()

    mocker.patch.object(
        beneficiary_service,
        "create_beneficiary",
        new=AsyncMock(return_value=created),
    )

    response = client.post(
        "/api/beneficiaries",
        json=payload,
    )

    assert response.status_code == 201
    assert response.json()["firstname"] == payload["firstname"]
    assert response.json()["age_range"] == payload["age_range"]
    assert response.json()["gender"] == payload["gender"]
    assert response.json()["status"] == BeneficiaryStatus.ACTIVE.value


def test_create_beneficiary_invalid_gender():
    """POST /beneficiaries rejects an invalid gender."""

    payload = sample_beneficiary()
    payload["gender"] = "invalid"

    response = client.post(
        "/api/beneficiaries",
        json=payload,
    )

    assert response.status_code == 422


def test_create_beneficiary_invalid_age_range():
    """POST /beneficiaries rejects an invalid age range."""

    payload = sample_beneficiary()
    payload["age_range"] = "invalid"

    response = client.post(
        "/api/beneficiaries",
        json=payload,
    )

    assert response.status_code == 422


def test_read_beneficiary_success(mocker):
    """GET /beneficiaries/{id} returns a beneficiary."""

    beneficiary = beneficiary_response()

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiary_by_id",
        new=AsyncMock(return_value=beneficiary),
    )

    response = client.get(f"/api/beneficiaries/{UUID_1}")

    assert response.status_code == 200
    assert response.json()["id"] == UUID_1
    assert response.json()["firstname"] == "Jean"
    assert response.json()["age_range"] == AgeRange.FROM_41_TO_60.value
    assert response.json()["gender"] == Gender.MALE.value


def test_read_beneficiary_not_found(mocker):
    """Getting an unknown beneficiary returns 404."""

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiary_by_id",
        new=AsyncMock(return_value=None),
    )

    response = client.get(f"/api/beneficiaries/{UUID_999}")

    assert response.status_code == 404


def test_update_beneficiary_success(mocker):
    """PUT /beneficiaries/{id} updates a beneficiary."""

    updated = beneficiary_response()
    updated["firstname"] = "Pierre"
    updated["lastname"] = "Martin"
    updated["status"] = BeneficiaryStatus.INACTIVE.value
    updated["age_range"] = AgeRange.FROM_26_TO_40.value
    updated["gender"] = Gender.FEMALE.value

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiary_by_id",
        new=AsyncMock(return_value=beneficiary_response()),
    )

    mocker.patch.object(
        beneficiary_service,
        "update_beneficiary",
        new=AsyncMock(return_value=updated),
    )

    payload = sample_beneficiary()
    payload.update(
        {
            "firstname": "Pierre",
            "lastname": "Martin",
            "age_range": AgeRange.FROM_26_TO_40.value,
            "gender": Gender.FEMALE.value,
            "status": BeneficiaryStatus.INACTIVE.value,
            "alert_flag": AlertLevel.HIGH.value,
        }
    )

    response = client.put(
        f"/api/beneficiaries/{UUID_1}",
        json=payload,
    )

    assert response.status_code == 200
    assert response.json()["firstname"] == "Pierre"
    assert response.json()["age_range"] == AgeRange.FROM_26_TO_40.value
    assert response.json()["gender"] == Gender.FEMALE.value
    assert response.json()["status"] == BeneficiaryStatus.INACTIVE.value


def test_update_beneficiary_not_found(mocker):
    """Updating an unknown beneficiary returns 404."""

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiary_by_id",
        new=AsyncMock(return_value=None),
    )

    response = client.put(
        f"/api/beneficiaries/{UUID_999}",
        json=sample_beneficiary(),
    )

    assert response.status_code == 404


def test_delete_beneficiary_success(mocker):
    """DELETE /beneficiaries/{id} deletes a beneficiary."""

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiary_by_id",
        new=AsyncMock(return_value=beneficiary_response()),
    )

    mocker.patch.object(
        beneficiary_service,
        "has_related_records",
        new=AsyncMock(return_value=False),
    )

    mocker.patch.object(
        beneficiary_service,
        "delete_beneficiary",
        new=AsyncMock(return_value=None),
    )

    response = client.delete(f"/api/beneficiaries/{UUID_1}")

    assert response.status_code == 204


def test_delete_beneficiary_not_found(mocker):
    """Deleting an unknown beneficiary returns 404."""

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiary_by_id",
        new=AsyncMock(return_value=None),
    )

    response = client.delete(f"/api/beneficiaries/{UUID_999}")

    assert response.status_code == 404


def test_delete_beneficiary_with_related_records_returns_409(mocker):
    """Deleting a beneficiary with related records returns 409."""

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiary_by_id",
        new=AsyncMock(return_value=beneficiary_response()),
    )

    mocker.patch.object(
        beneficiary_service,
        "has_related_records",
        new=AsyncMock(return_value=True),
    )

    response = client.delete(f"/api/beneficiaries/{UUID_1}")

    assert response.status_code == 409


def test_manager_can_read_beneficiaries(mocker, set_current_user):
    """A manager can read beneficiaries."""

    set_current_user("manager")

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiaries",
        new=AsyncMock(return_value=[]),
    )

    response = client.get("/api/beneficiaries")

    assert response.status_code == 200
    assert response.json() == []


def test_manager_can_create_beneficiary(mocker, set_current_user):
    """A manager can create beneficiaries."""

    set_current_user("manager")

    mocker.patch.object(
        beneficiary_service,
        "create_beneficiary",
        new=AsyncMock(return_value=beneficiary_response()),
    )

    response = client.post(
        "/api/beneficiaries",
        json=sample_beneficiary(),
    )

    assert response.status_code == 201


def test_volunteer_can_read_beneficiaries(mocker, set_current_user):
    """A volunteer can read beneficiaries."""

    set_current_user("volunteer")

    mocker.patch.object(
        beneficiary_service,
        "get_beneficiaries",
        new=AsyncMock(return_value=[]),
    )

    response = client.get("/api/beneficiaries")

    assert response.status_code == 200


def test_volunteer_cannot_create_beneficiary(set_current_user):
    """A volunteer cannot create beneficiaries."""

    set_current_user("volunteer")

    response = client.post(
        "/api/beneficiaries",
        json=sample_beneficiary(),
    )

    assert response.status_code == 403


def test_volunteer_cannot_update_beneficiary(set_current_user):
    """A volunteer cannot update beneficiaries."""

    set_current_user("volunteer")

    response = client.put(
        f"/api/beneficiaries/{UUID_1}",
        json=sample_beneficiary(),
    )

    assert response.status_code == 403


def test_volunteer_cannot_delete_beneficiary(set_current_user):
    """A volunteer cannot delete beneficiaries."""

    set_current_user("volunteer")

    response = client.delete(f"/api/beneficiaries/{UUID_1}")

    assert response.status_code == 403
