"""Keycloak Admin API operations used to assign application roles."""

from uuid import UUID

from fastapi import HTTPException, status
from keycloak import KeycloakAdmin
from keycloak.exceptions import KeycloakError

from app.core.config import settings
from app.core.enums import Permission

ROLE_PREFIX = "role:"


class KeycloakAdminError(Exception):
    """Raised when a Keycloak Admin API operation fails."""


_admin_client = KeycloakAdmin(
    server_url=settings.KEYCLOAK_URL,
    realm_name=settings.KEYCLOAK_REALM,
    client_id=settings.KEYCLOAK_ADMIN_CLIENT_ID,
    client_secret_key=settings.KEYCLOAK_ADMIN_CLIENT_SECRET.get_secret_value(),
    grant_type="client_credentials",
    timeout=10,
)


def _keycloak_role_name(role: str) -> str:
    return role if role.startswith(ROLE_PREFIX) else f"{ROLE_PREFIX}{role}"


def _application_role_names(mappings: list[dict]) -> list[str]:
    return sorted(
        {
            name.removeprefix(ROLE_PREFIX)
            for mapping in mappings
            if isinstance(mapping, dict)
            and isinstance((name := mapping.get("name")), str)
            and name.startswith(ROLE_PREFIX)
            and name.removeprefix(ROLE_PREFIX)
        }
    )


async def get_application_roles() -> list[str]:
    """Fetch application role names from Keycloak without their prefix."""
    try:
        mappings = await _admin_client.a_get_client_roles(
            settings.KEYCLOAK_CLIENT_UUID,
            brief_representation=False,
        )
    except KeycloakError as exc:
        raise KeycloakAdminError(
            "Could not load application roles from Keycloak"
        ) from exc
    return _application_role_names(mappings)


def _role_mappings(mappings: list[dict]) -> list[dict]:
    """Select application role mappings from a user's client-role mappings."""
    return [
        mapping
        for mapping in mappings
        if isinstance(mapping, dict)
        and isinstance(mapping.get("name"), str)
        and mapping["name"].startswith(ROLE_PREFIX)
    ]


async def _replace_role_mappings(
    user_id: UUID,
    client_uuid: str,
    current: list[dict],
    replacement: list[dict],
) -> None:
    """Replace only `role:` mappings, preserving other client roles."""
    role_mappings = _role_mappings(current)
    if role_mappings:
        await _admin_client.a_delete_client_roles_of_user(
            str(user_id),
            client_uuid,
            role_mappings,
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
        current = await _admin_client.a_get_client_roles_of_user(
            str(user_id), settings.KEYCLOAK_CLIENT_UUID
        )
        previous = _role_mappings(current)
        role_name = _keycloak_role_name(role)
        if len(previous) == 1 and previous[0].get("name") == role_name:
            return previous

        replacement = await _admin_client.a_get_client_role(
            settings.KEYCLOAK_CLIENT_UUID, role_name
        )
        try:
            await _replace_role_mappings(
                user_id,
                settings.KEYCLOAK_CLIENT_UUID,
                current,
                [replacement],
            )
        except KeycloakError as exc:
            try:
                latest = await _admin_client.a_get_client_roles_of_user(
                    str(user_id), settings.KEYCLOAK_CLIENT_UUID
                )
                await _replace_role_mappings(
                    user_id,
                    settings.KEYCLOAK_CLIENT_UUID,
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
    """Restore the `role:` mappings returned by `replace_user_role`."""
    try:
        current = await _admin_client.a_get_client_roles_of_user(
            str(user_id), settings.KEYCLOAK_CLIENT_UUID
        )
        await _replace_role_mappings(
            user_id,
            settings.KEYCLOAK_CLIENT_UUID,
            current,
            previous,
        )
    except KeycloakError as exc:
        raise KeycloakAdminError("Keycloak role rollback failed") from exc


def extract_role_and_permissions(
    payload: dict,
) -> tuple[str, list[Permission]]:
    """Read the single application role and recognized permissions from a JWT."""
    client_roles = (
        payload.get("resource_access", {})
        .get(settings.KEYCLOAK_CLIENT_ID, {})
        .get("roles", [])
    )
    role_names = {
        item.removeprefix(ROLE_PREFIX)
        for item in client_roles
        if isinstance(item, str)
        and item.startswith(ROLE_PREFIX)
        and item.removeprefix(ROLE_PREFIX)
    }
    if len(role_names) != 1:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User does not have a valid application role assigned.",
        )
    role = next(iter(role_names))
    permissions = [
        permission for permission in Permission if permission.value in client_roles
    ]
    return role, permissions
