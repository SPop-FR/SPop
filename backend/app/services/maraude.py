"""Business logic for maraude management."""

from collections.abc import Sequence
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.maraude import Maraude, MaraudeParticipant
from app.models.route import Route
from app.models.team import Team
from app.models.user import User
from app.schemas.maraude import MaraudeCreate


async def get_maraudes(
    db: AsyncSession, skip: int = 0, limit: int = 50
) -> Sequence[Maraude]:
    """Fetch a paginated list of maraudes with their participants."""

    stmt = (
        select(Maraude)
        .options(selectinload(Maraude.participants))
        .offset(skip)
        .limit(limit)
    )

    result = await db.execute(stmt)

    return result.scalars().all()


async def get_maraude_by_id(db: AsyncSession, maraude_id: UUID) -> Maraude | None:
    """Fetch a maraude by ID with its participants."""

    stmt = (
        select(Maraude)
        .options(selectinload(Maraude.participants))
        .where(Maraude.id == maraude_id)
    )

    result = await db.execute(stmt)

    return result.scalar_one_or_none()


async def get_team_by_id(db: AsyncSession, team_id: UUID) -> Team | None:
    """Fetch a team by ID."""

    result = await db.execute(select(Team).where(Team.id == team_id))

    return result.scalar_one_or_none()


async def get_route_by_id(db: AsyncSession, route_id: UUID) -> Route | None:
    """Fetch a route by ID."""

    result = await db.execute(select(Route).where(Route.id == route_id))

    return result.scalar_one_or_none()


async def get_users_by_ids(db: AsyncSession, user_ids: list[UUID]) -> Sequence[User]:
    """Fetch users matching the provided IDs."""

    if not user_ids:
        return []

    result = await db.execute(select(User).where(User.id.in_(user_ids)))

    return result.scalars().all()


async def create_maraude(
    db: AsyncSession, maraude_in: MaraudeCreate, created_by: UUID | None = None
) -> Maraude:
    """Create a maraude and its participants atomically."""

    maraude = Maraude(
        team_id=maraude_in.team_id,
        route_id=maraude_in.route_id,
        planned_date=maraude_in.planned_date,
        brief_notes=maraude_in.brief_notes,
        created_by=created_by,
    )

    db.add(maraude)

    await db.flush()

    participants = [
        MaraudeParticipant(
            maraude_id=maraude.id,
            user_id=user_id,
        )
        for user_id in maraude_in.participant_ids
    ]

    db.add_all(participants)

    await db.commit()

    return await get_maraude_by_id(db, maraude.id)
