from fastapi.testclient import TestClient

from app.main import app


def test_swagger_ui_uses_pkce_for_authorization_code_flow():
    response = TestClient(app).get("/docs")

    assert response.status_code == 200
    assert "usePkceWithAuthorizationCodeGrant" in response.text
