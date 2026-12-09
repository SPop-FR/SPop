"""Security utilities for hashing and JWT token generation."""

from fastapi import Depends, HTTPException, status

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
