"""Unit tests for the authentication router."""

from unittest.mock import patch

from fastapi.testclient import TestClient

from app.core.security import get_password_hash
from app.main import app
from app.models.user import User

client = TestClient(app)

MOCK_ACTIVE_USER = User(
    id=1,
    email="test@spop.fr",
    hashed_password=get_password_hash("test_password"),
    is_active=True,
)

MOCK_INACTIVE_USER = User(
    id=2,
    email="inactive@spop.fr",
    hashed_password=get_password_hash("test_password"),
    is_active=False,
)


def test_login_success():
    """Test successful login returns a valid JWT token."""
    with patch("app.routers.auth.get_user_by_email", return_value=MOCK_ACTIVE_USER):
        response = client.post(
            "/api/auth/login",
            data={"username": "test@spop.fr", "password": "test_password"},
        )
        assert response.status_code == 200
        assert "access_token" in response.json()
        assert response.json()["token_type"] == "bearer"


def test_login_inactive_user_forbidden():
    """Test login fails with 403 Forbidden when user account is inactive."""
    with patch("app.routers.auth.get_user_by_email", return_value=MOCK_INACTIVE_USER):
        response = client.post(
            "/api/auth/login",
            data={"username": "inactive@spop.fr", "password": "test_password"},
        )
        assert response.status_code == 403
        assert response.json()["detail"] == "The user account has been disabled"


def test_login_wrong_password():
    """Test login fails with incorrect password and uniform error message."""
    with patch("app.routers.auth.get_user_by_email", return_value=MOCK_ACTIVE_USER):
        response = client.post(
            "/api/auth/login",
            data={"username": "test@spop.fr", "password": "WrongPassword!"},
        )
        assert response.status_code == 401
        assert response.json()["detail"] == "Email or password incorrect"


def test_login_user_not_found():
    """Test login fails when user does not exist with uniform error message."""
    with patch("app.routers.auth.get_user_by_email", return_value=None):
        response = client.post(
            "/api/auth/login",
            data={"username": "unknown@spop.fr", "password": "test_password"},
        )
        assert response.status_code == 401
        assert response.json()["detail"] == "Email or password incorrect"


def test_login_missing_fields():
    """Test login fails with validation error if fields are missing."""
    response = client.post("/api/auth/login", data={"username": "test@spop.fr"})
    # Password is missing, should return a 422 Unprocessable Entity error
    assert response.status_code == 422
