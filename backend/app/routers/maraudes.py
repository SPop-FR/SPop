"""API routes for maraude management."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import Permission
from app.core.security import require_permissions
from app.db.database import get_db
from app.schemas.maraude import MaraudeCreate, MaraudeResponse
from app.services import maraude as maraude_service

router = APIRouter(prefix="/maraudes", tags=["Maraudes"])


@router.post("", response_model=MaraudeResponse, status_code=status.HTTP_201_CREATED)
async def create_maraude(
    maraude_in: MaraudeCreate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.MANAGE_MARAUDES])),
):
    """Create a new maraude with its participants."""

    team = await maraude_service.get_team_by_id(
        db,
        team_id=maraude_in.team_id,
    )

    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Équipe introuvable.",
        )

    if maraude_in.route_id is not None:
        route = await maraude_service.get_route_by_id(
            db,
            route_id=maraude_in.route_id,
        )

        if not route:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Parcours introuvable.",
            )

    users = await maraude_service.get_users_by_ids(
        db,
        user_ids=maraude_in.participant_ids,
    )

    found_user_ids = {user.id for user in users}

    missing_user_ids = [
        user_id
        for user_id in maraude_in.participant_ids
        if user_id not in found_user_ids
    ]

    if missing_user_ids:
        missing_ids_str = [str(user_id) for user_id in missing_user_ids]
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Un ou plusieurs utilisateurs sont introuvables : "
                f"{missing_ids_str}."
            ),
        )

    maraude = await maraude_service.create_maraude(
        db=db,
        maraude_in=maraude_in,
        created_by=current_user.id,
    )

    return maraude


@router.get("", response_model=list[MaraudeResponse])
async def read_maraudes(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.READ_MARAUDES])),
):
    """Get all maraudes."""

    return await maraude_service.get_maraudes(db)
