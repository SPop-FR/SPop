from app.core.security import create_access_token


def admin_headers():
    token = create_access_token(subject="1")

    return {"Authorization": f"Bearer {token}"}


def sample_user():
    """Return a sample user dictionary for testing purposes."""
    return {
        "email": "john@example.com",
        "password": "SuperPassword123!",
        "first_name": "John",
        "last_name": "Doe",
        "role": "volunteer",
        "has_driving_license": True,
    }
