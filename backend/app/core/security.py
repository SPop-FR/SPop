"""Security utilities for hashing and JWT token generation."""

from datetime import UTC, datetime, timedelta
from typing import Any

import bcrypt
import jwt
from fastapi import Depends, HTTPException, status

from app.core.config import settings
from app.core.deps import get_current_user
from app.core.enums import Permission, UserRole

# TODO: Mapping statique (pourrait être en base de données plus tard)
ROLE_PERMISSIONS = {
    UserRole.ADMIN: [
        Permission.CREATE_USER,
        Permission.READ_USERS,
        Permission.UPDATE_USER,
        Permission.DELETE_USER,
        Permission.READ_TEAMS,
        Permission.MANAGE_TEAMS,
        Permission.READ_MARAUDES,
        Permission.MANAGE_MARAUDES,
        Permission.READ_BENEFICIARIES,
        Permission.MANAGE_BENEFICIARIES,
    ],
    UserRole.MANAGER: [
        Permission.READ_USERS,
        Permission.READ_TEAMS,
        Permission.READ_MARAUDES,
        Permission.MANAGE_MARAUDES,
        Permission.READ_BENEFICIARIES,
        Permission.MANAGE_BENEFICIARIES,
    ],
    UserRole.VOLUNTEER: [
        Permission.READ_MARAUDES,
        Permission.READ_BENEFICIARIES,
    ],
}


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain password against a hashed one."""
    password_bytes = plain_password.encode("utf-8")
    hashed_bytes = hashed_password.encode("utf-8")
    return bcrypt.checkpw(password_bytes, hashed_bytes)


def get_password_hash(password: str) -> str:
    """Generate a bcrypt hash from a plain password."""
    password_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt()
    hashed_bytes = bcrypt.hashpw(password_bytes, salt)
    return hashed_bytes.decode("utf-8")


def create_access_token(
    subject: str | Any, expires_delta: timedelta | None = None
) -> str:
    """Create a JWT access token for authentication."""
    if expires_delta:
        expire = datetime.now(UTC) + expires_delta
    else:
        expire = datetime.now(UTC) + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )

    to_encode = {"exp": expire, "sub": str(subject)}

    encoded_jwt = jwt.encode(
        to_encode, settings.SECRET_KEY.get_secret_value(), algorithm=settings.ALGORITHM
    )

    return encoded_jwt


def require_permissions(required_permissions: list[Permission]):
    """Générateur de dépendance pour vérifier les permissions granulaires."""

    async def permission_checker(current_user=Depends(get_current_user)):
        user_perms = ROLE_PERMISSIONS.get(current_user.role, [])
        for perm in required_permissions:
            if perm not in user_perms:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Permissions insuffisantes pour cette action.",
                )
        return current_user

    return permission_checker
