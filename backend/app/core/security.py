"""Security utilities for hashing and JWT token generation."""

from fastapi import Depends, HTTPException, status

from app.core.deps import get_current_user
from app.core.enums import Permission


def require_permissions(required_permissions: list[Permission]):
    """Générateur de dépendance pour vérifier les permissions granulaires."""

    async def permission_checker(current_user=Depends(get_current_user)):
        user_perms = set(current_user.permissions)
        for perm in required_permissions:
            if perm not in user_perms:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Permissions insuffisantes pour cette action.",
                )
        return current_user

    return permission_checker
