"""API routes for team management."""

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import Permission
from app.core.security import require_permissions
from app.db.database import get_db
from app.schemas.team import (
    TeamCreate,
    TeamResponse,
    TeamUpdate,
    UsersAssign,
)
from app.services import team as team_service
from app.services import user as user_service

router = APIRouter(prefix="/teams", tags=["Teams"])


@router.get("", response_model=list[TeamResponse])
async def read_teams(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.READ_TEAMS])),
):
    """Get all teams."""

    return await team_service.get_teams(db, skip=skip, limit=limit)


@router.get("/{team_id}", response_model=TeamResponse)
async def read_team(
    team_id: int = Path(..., gt=0),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.READ_TEAMS])),
):
    """Get a team by ID."""

    team = await team_service.get_team_by_id(db, team_id=team_id)

    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Équipe introuvable.",
        )
    return team


@router.post("", response_model=TeamResponse, status_code=status.HTTP_201_CREATED)
async def create_team(
    team_in: TeamCreate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.MANAGE_TEAMS])),
):
    """Create a new team."""

    existing_team = await team_service.get_team_by_name(db, name=team_in.name)

    if existing_team:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Une équipe avec ce nom existe déjà.",
        )

    try:
        return await team_service.create_team(db=db, team_in=team_in)

    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Une équipe existe déjà pour ce jour.",
        ) from None


@router.put("/{team_id}", response_model=TeamResponse)
async def update_team(
    team_in: TeamUpdate,
    team_id: int = Path(..., gt=0),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.MANAGE_TEAMS])),
):
    """Update an existing team."""

    team = await team_service.get_team_by_id(db, team_id=team_id)

    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Équipe introuvable.",
        )

    try:
        return await team_service.update_team(db=db, team=team, team_in=team_in)

    except IntegrityError:
        await db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Une équipe existe déjà pour ce jour.",
        ) from None


@router.delete("/{team_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_team(
    team_id: int = Path(..., gt=0),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.MANAGE_TEAMS])),
):
    """Delete an existing team."""

    team = await team_service.get_team_by_id(db, team_id=team_id)

    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Équipe introuvable.",
        )

    await team_service.delete_team(db=db, team=team)


@router.post("/{team_id}/users/bulk", status_code=status.HTTP_200_OK)
async def assign_users_to_team(
    users_assign: UsersAssign,
    team_id: int = Path(..., gt=0),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.MANAGE_TEAMS])),
):
    """Assign multiple users to a team."""

    team = await team_service.get_team_by_id(
        db,
        team_id=team_id,
    )

    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Équipe introuvable.",
        )

    for user_id in users_assign.user_ids:
        user = await user_service.get_user_by_id(
            db,
            user_id=user_id,
        )

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Utilisateur {user_id} introuvable.",
            )

    success = await team_service.assign_users_to_team(
        db,
        user_ids=users_assign.user_ids,
        team_id=team_id,
    )

    if not success:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Un ou plusieurs utilisateurs appartiennent déjà à cette équipe.",
        )

    return {"message": "Utilisateurs assignés avec succès à l'équipe."}


@router.delete("/{team_id}/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_user_from_team(
    team_id: int = Path(..., gt=0),
    user_id: int = Path(..., gt=0),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.MANAGE_TEAMS])),
):
    """Remove a user from a team."""

    team = await team_service.get_team_by_id(db, team_id=team_id)

    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Équipe introuvable.",
        )

    user = await user_service.get_user_by_id(db, user_id=user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable.",
        )

    removed = await team_service.remove_user_from_team(
        db,
        user_id=user_id,
        team_id=team_id,
    )

    if not removed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="L'utilisateur n'appartient pas à cette équipe.",
        )
