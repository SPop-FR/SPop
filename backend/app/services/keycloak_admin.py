"""Keycloak Admin API operations used to assign application roles."""

from uuid import UUID

from fastapi import HTTPException, status
from keycloak import KeycloakAdmin
from keycloak.exceptions import KeycloakError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models import User
from app.services import user as user_service


class KeycloakAdminError(Exception):
    """Raised when a Keycloak Admin API operation fails."""


_admin_client = KeycloakAdmin(
    server_url=(settings.KEYCLOAK_INTERNAL_URL or settings.KEYCLOAK_URL).rstrip("/")
    + "/",
    realm_name=settings.KEYCLOAK_REALM,
    client_id=settings.KEYCLOAK_ADMIN_CLIENT_ID,
    client_secret_key=settings.KEYCLOAK_ADMIN_CLIENT_SECRET.get_secret_value(),
    grant_type="client_credentials",
    timeout=10,
)


async def _get_client_uuid() -> str:
    """Use an explicitly configured UUID, or resolve the application client by name."""
    if settings.KEYCLOAK_CLIENT_UUID:
        return settings.KEYCLOAK_CLIENT_UUID
    client_uuid = await _admin_client.a_get_client_id(settings.KEYCLOAK_CLIENT_ID)
    if not client_uuid:
        raise KeycloakAdminError("Application client not found in Keycloak")
    return client_uuid


def _keycloak_role_name(role: str) -> str:
    return (
        role
        if role.startswith(settings.KEYCLOAK_ROLE_PREFIX)
        else f"{settings.KEYCLOAK_ROLE_PREFIX}{role}"
    )


def _app_role_name(role: str) -> str:
    return role.removeprefix(settings.KEYCLOAK_ROLE_PREFIX)


def _application_role_names(roles: list[dict]) -> list[str]:
    return sorted(
        {
            name.removeprefix(settings.KEYCLOAK_ROLE_PREFIX)
            for role in roles
            if isinstance(role, dict)
            and isinstance((name := role.get("name")), str)
            and name.startswith(settings.KEYCLOAK_ROLE_PREFIX)
            and name != settings.KEYCLOAK_ROLE_PREFIX
        }
    )


async def get_application_roles_names() -> list[str]:
    """Fetch application role names from Keycloak without their prefix."""
    try:
        roles = await _admin_client.a_get_client_roles(
            await _get_client_uuid(),
            brief_representation=False,
        )
    except KeycloakError as exc:
        raise KeycloakAdminError(
            "Could not load application roles from Keycloak"
        ) from exc
    return _application_role_names(roles)


def _application_roles(roles: list[dict]) -> list[dict]:
    """Select application role roles from a user's client-role roles."""
    return [
        role
        for role in roles
        if role["name"].startswith(settings.KEYCLOAK_ROLE_PREFIX)
        and role["name"] != settings.KEYCLOAK_ROLE_PREFIX
    ]


async def _replace_roles(
    user_id: UUID,
    client_uuid: str,
    current: list[dict],
    replacement: list[dict],
) -> None:
    """Replace only `role:` roles, preserving other client roles."""
    roles = _application_roles(current)
    if roles:
        await _admin_client.a_delete_client_roles_of_user(
            str(user_id),
            client_uuid,
            roles,
        )
    if replacement:
        await _admin_client.a_assign_client_role(
            str(user_id),
            client_uuid,
            replacement,
        )


async def replace_user_role(user_id: UUID, role: str) -> list[dict]:
    """Replace the user's assigned `role:` client role and return the previous one."""
    try:
        client_uuid = await _get_client_uuid()
        current = await _admin_client.a_get_client_roles_of_user(
            str(user_id), client_uuid
        )
        previous = _application_roles(current)
        role_name = _keycloak_role_name(role)
        if len(previous) == 1 and previous[0].get("name") == role_name:
            return previous

        replacement = await _admin_client.a_get_client_role(client_uuid, role_name)
        try:
            await _replace_roles(
                user_id,
                client_uuid,
                current,
                [replacement],
            )
        except KeycloakError as exc:
            try:
                latest = await _admin_client.a_get_client_roles_of_user(
                    str(user_id), client_uuid
                )
                await _replace_roles(
                    user_id,
                    client_uuid,
                    latest,
                    previous,
                )
            except KeycloakError as rollback_error:
                raise KeycloakAdminError(
                    "Role update failed and Keycloak rollback also failed"
                ) from rollback_error
            raise KeycloakAdminError("Keycloak role update failed") from exc

        return previous
    except KeycloakError as exc:
        raise KeycloakAdminError("Keycloak role operation failed") from exc


async def restore_user_roles(user_id: UUID, previous: list[dict]) -> None:
    """Restore the `role:` roles returned by `replace_user_role`."""
    try:
        client_uuid = await _get_client_uuid()
        current = await _admin_client.a_get_client_roles_of_user(
            str(user_id), client_uuid
        )
        await _replace_roles(
            user_id,
            client_uuid,
            current,
            previous,
        )
    except KeycloakError as exc:
        raise KeycloakAdminError("Keycloak role rollback failed") from exc


def _default_role(roles: list[dict]) -> str:
    """Returns the default role"""
    default_roles = [
        role
        for role in roles
        if role["attributes"].get("default", [""])[0].lower() == "true"
    ]
    if len(default_roles) != 1:
        raise KeycloakAdminError("Need exactly one role from Keycloak")
    return default_roles[0]["name"].removeprefix(settings.KEYCLOAK_ROLE_PREFIX)


def _user_highest_priority_role(
    app_roles: list[dict], user_role_names: list[str]
) -> str:
    """Returns the user's highest priority role, returns default if none valid"""
    priorities = {
        _app_role_name(r["name"]): int(r["attributes"]["priority"][0])
        for r in app_roles
        if r["attributes"].get("priority", [""])[0].isdigit()
    }
    return min(
        (name for name in user_role_names if name in priorities),
        key=priorities.__getitem__,
        default=_default_role(app_roles),
    )


async def sync_user_role(db: AsyncSession, user: User, token_roles: list[str]) -> User:
    """Sync user's role in Keycloak and DB based on JWT token
    Rules:
        1. Keycloak is the source of truth. DB is a copy.
        2. Only one role per user.
        3. If role differ between token and DB. Resync with Keycloak.
        4. If role differs between Keycloak and DB. Update DB.
        5. If no role in Keycloak. Assign the default role in Keycloak.
        6. If more than one role in Keycloak. Keep the highest priority one in Keycloak.
        7. If role differ between token and Keycloak, raise 401.
    """
    # No diff, no need for sync
    if len(token_roles) == 1 and token_roles[0] == user.role:
        return user

    stale_token_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Your token is stale, please log back in.",
    )
    try:
        client_uuid = await _get_client_uuid()
        current_roles = await _admin_client.a_get_client_roles_of_user(
            str(user.id),
            client_uuid,
        )
        current_roles = _application_role_names(current_roles)

        if len(current_roles) == 1:
            user = await user_service.update_user_role(db, user, current_roles[0])

            # Keycloak & token unsynced, token's stale
            if len(token_roles) != 1 or token_roles[0] != current_roles[0]:
                raise stale_token_exception
            return user

        roles = await _admin_client.a_get_client_roles(
            client_uuid,
            brief_representation=False,
        )
        app_roles = _application_roles(roles)

        # Rule 5 & 6. If no role _user_highest_priority_role returns default.
        priority_role = _user_highest_priority_role(app_roles, current_roles)
        await replace_user_role(user.id, priority_role)
        await user_service.update_user_role(db, user, priority_role)
        raise stale_token_exception
    except KeycloakError as exc:
        raise KeycloakAdminError("Keycloak role operation failed") from exc
