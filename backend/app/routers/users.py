"""Router for user-related endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.core.security import Permission, require_permissions
from app.db.database import get_db
from app.schemas.user import UserCreateAdmin, UserResponse, UserUpdate
from app.services import user as user_service

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
async def read_current_user(
    current_user=Depends(get_current_user),
):
    """Return the currently authenticated user."""
    return current_user


@router.post("", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    user_in: UserCreateAdmin,
    db: AsyncSession = Depends(get_db),
    # Vérification granulaire de la permission
    current_user=Depends(require_permissions([Permission.CREATE_USER])),
):
    user = await user_service.get_user_by_email(db, email=user_in.email)
    if user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Cet email est déjà utilisé."
        )
    # Le hachage via pwd_context.hash() doit être fait ici ou dans le CRUD
    return await user_service.create_user(db=db, user_in=user_in)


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

    return await user_service.update_user(
        db=db,
        user=user,
        user_in=user_in,
    )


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
