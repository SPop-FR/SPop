"""Unit tests for security core functions."""

from datetime import timedelta

import jwt
import pytest

from app.core.config import settings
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
