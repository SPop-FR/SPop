"""Unit tests for the authentication router."""

from unittest.mock import patch

from fastapi.testclient import TestClient

from app.core.security import get_password_hash
from app.main import app
from app.models.user import User
from tests.conftest import UUID_1

client = TestClient(app)

MOCK_USER = User(
    id=UUID_1,
    email="test@spop.fr",
    hashed_password=get_password_hash("test_password"),
)


def test_login_success():
    """Test successful login returns a valid JWT token."""
    with patch("app.routers.auth.get_user_by_email", return_value=MOCK_USER):
        response = client.post(
            "/api/auth/login",
            data={"username": "test@spop.fr", "password": "test_password"},
        )
        assert response.status_code == 200
        assert "access_token" in response.json()
        assert response.json()["token_type"] == "bearer"


def test_login_wrong_password():
    """Test login fails with incorrect password."""
    with patch("app.routers.auth.get_user_by_email", return_value=MOCK_USER):
        response = client.post(
            "/api/auth/login",
            data={"username": "test@spop.fr", "password": "WrongPassword!"},
        )
        assert response.status_code == 401
        assert response.json()["detail"] == "Email or password incorrect"


def test_login_user_not_found():
    """Test login fails when user does not exist."""
    with patch("app.routers.auth.get_user_by_email", return_value=None):
        response = client.post(
            "/api/auth/login",
            data={"username": "unknown@spop.fr", "password": "test_password"},
        )
        assert response.status_code == 401


def test_login_missing_fields():
    """Test login fails with validation error if fields are missing."""
    response = client.post("/api/auth/login", data={"username": "test@spop.fr"})
    # Password is missing, should return a 422 Unprocessable Entity error
    assert response.status_code == 422
