"""Unit tests for security core functions."""

from datetime import timedelta

import jwt
import pytest
from pydantic import ValidationError

from app.core.config import Settings, settings
from app.core.security import create_access_token, get_password_hash, verify_password


def test_password_hashing_and_verification():
    """Test that passwords are hashed correctly and can be verified."""
    password = "test_password!"

    hashed = get_password_hash(password)
    assert hashed != password

    assert verify_password(password, hashed) is True

    assert verify_password("WrongPassword!", hashed) is False


def test_create_access_token_payload():
    """Test JWT token generation and payload structure."""
    subject_id = "user_42"
    token = create_access_token(subject=subject_id)

    assert isinstance(token, str)
    assert len(token) > 0

    payload = jwt.decode(
        token, settings.SECRET_KEY.get_secret_value(), algorithms=[settings.ALGORITHM]
    )

    assert payload["sub"] == subject_id
    assert "exp" in payload


def test_expired_token_raises_error():
    """Test that an expired token raises ExpiredSignatureError when decoded."""
    # Simulate a token that expired 5 minutes ago
    past_delta = timedelta(minutes=-5)
    expired_token = create_access_token(subject="user_42", expires_delta=past_delta)

    # Check that decoding the expired token raises an ExpiredSignatureError
    with pytest.raises(jwt.ExpiredSignatureError):
        jwt.decode(
            expired_token,
            settings.SECRET_KEY.get_secret_value(),
            algorithms=[settings.ALGORITHM],
        )


def test_invalid_token_signature_raises_error():
    """Test that a tampered token raises InvalidSignatureError."""

    valid_token = create_access_token(subject="user_42")

    header, payload, signature = valid_token.split(".")

    tampered_signature = ("a" if signature[0] != "a" else "b") + signature[1:]

    tampered_token = f"{header}.{payload}.{tampered_signature}"

    with pytest.raises(jwt.InvalidSignatureError):
        jwt.decode(
            tampered_token,
            settings.SECRET_KEY.get_secret_value(),
            algorithms=[settings.ALGORITHM],
        )


def test_settings_secret_key_minimum_length():
    """Test that Settings rejects a SECRET_KEY shorter than 32 characters."""
    with pytest.raises(ValidationError) as exc_info:
        Settings(
            PROJECT_NAME="Test Project",
            DATABASE_URL="postgresql+asyncpg://user:pass@localhost:5432/test_db",
            SECRET_KEY="short_secret_key_too_weak",
            ALGORITHM="HS256",
            ACCESS_TOKEN_EXPIRE_MINUTES=60,
            _env_file=None,
        )

    errors = exc_info.value.errors()
    assert any(err["loc"] == ("SECRET_KEY",) for err in errors)
    assert any("at least 32" in err["msg"] for err in errors)


def test_settings_accepts_valid_secret_key():
    """Test that Settings accepts a SECRET_KEY with at least 32 characters."""
    valid_key = "a" * 32
    valid_settings = Settings(
        PROJECT_NAME="Test Project",
        DATABASE_URL="postgresql+asyncpg://user:pass@localhost:5432/test_db",
        SECRET_KEY=valid_key,
        ALGORITHM="HS256",
        ACCESS_TOKEN_EXPIRE_MINUTES=60,
        _env_file=None,
    )
    assert valid_settings.SECRET_KEY.get_secret_value() == valid_key
