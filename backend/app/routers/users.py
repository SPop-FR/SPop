"""Router for user-related endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.core.enums import Permission
from app.core.security import require_permissions
from app.db.database import get_db
from app.schemas.user import CurrentUserResponse, UserResponse, UserUpdate
from app.services import keycloak_admin
from app.services import user as user_service

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=CurrentUserResponse)
async def read_current_user(
    current_user=Depends(get_current_user),
):
    """Return the currently authenticated user."""
    return current_user


@router.get("", response_model=list[UserResponse])
async def read_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),  # Protection anti-DOS
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.READ_USERS])),
):
    return await user_service.get_users(db, skip=skip, limit=limit)


@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: UUID,
    user_in: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.UPDATE_USER])),
):
    user = await user_service.get_user_by_id(db, user_id)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable.",
        )

    existing_user = await user_service.get_user_by_email(db, email=user_in.email)

    if existing_user and existing_user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cet email est déjà utilisé.",
        )

    previous_roles = None
    if user.role != user_in.role.value:
        try:
            previous_roles = await keycloak_admin.replace_user_role(
                user_id=user.id,
                role=user_in.role,
            )
        except keycloak_admin.KeycloakAdminError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Could not update the user's Keycloak role.",
            ) from exc

    try:
        return await user_service.update_user(
            db=db,
            user=user,
            user_in=user_in,
        )
    except SQLAlchemyError:
        await db.rollback()
        if previous_roles is not None:
            try:
                await keycloak_admin.restore_user_roles(user.id, previous_roles)
            except keycloak_admin.KeycloakAdminError as rollback_error:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail=(
                        "The local user update failed and the Keycloak role could "
                        "not be restored; manual reconciliation is required."
                    ),
                ) from rollback_error
        raise


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.DELETE_USER])),
):
    user = await user_service.get_user_by_id(db, user_id)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable.",
        )

    await user_service.delete_user(db, user)
