"""Business logic for team management."""

from collections.abc import Sequence
from uuid import UUID

from sqlalchemy import delete, insert, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.team import Team, user_team_association
from app.schemas.team import TeamCreate, TeamUpdate


async def get_teams(
    db: AsyncSession,
    skip: int = 0,
    limit: int = 50,
) -> Sequence[Team]:
    """Fetch a paginated list of teams with their members."""

    stmt = select(Team).options(selectinload(Team.members)).offset(skip).limit(limit)

    result = await db.execute(stmt)

    return result.scalars().all()


async def get_team_by_id(
    db: AsyncSession,
    team_id: UUID,
) -> Team | None:
    """Fetch a team by its ID with its members."""

    stmt = select(Team).options(selectinload(Team.members)).where(Team.id == team_id)

    result = await db.execute(stmt)

    return result.scalar_one_or_none()


async def get_team_by_name(
    db: AsyncSession,
    name: str,
) -> Team | None:
    """Fetch a team by its name."""

    stmt = select(Team).where(Team.name == name)

    result = await db.execute(stmt)

    return result.scalar_one_or_none()


async def create_team(
    db: AsyncSession,
    team_in: TeamCreate,
) -> Team:
    """Create a new team."""

    db_team = Team(**team_in.model_dump())

    db.add(db_team)

    await db.commit()

    stmt = select(Team).options(selectinload(Team.members)).where(Team.id == db_team.id)

    result = await db.execute(stmt)

    return result.scalar_one()


async def update_team(
    db: AsyncSession,
    team: Team,
    team_in: TeamUpdate,
) -> Team:
    """Update an existing team."""

    team.name = team_in.name
    team.description = team_in.description
    team.day = team_in.day

    await db.commit()
    await db.refresh(team)

    return team


async def delete_team(
    db: AsyncSession,
    team: Team,
) -> None:
    """Delete an existing team."""

    await db.delete(team)

    await db.commit()


async def assign_users_to_team(
    db: AsyncSession,
    user_ids: list[UUID],
    team_id: UUID,
) -> bool:
    """Assign multiple users to a team.

    Returns False when an association already exists
    or when one of the referenced records does not exist.
    """

    values = [
        {
            "user_id": user_id,
            "team_id": team_id,
        }
        for user_id in user_ids
    ]

    stmt = insert(user_team_association).values(values)

    try:
        await db.execute(stmt)
        await db.commit()

        return True

    except IntegrityError:
        await db.rollback()

        return False


async def remove_user_from_team(
    db: AsyncSession,
    user_id: UUID,
    team_id: UUID,
) -> bool:
    """Remove a user from a team.

    Returns True when an association was removed,
    otherwise False.
    """

    stmt = delete(user_team_association).where(
        user_team_association.c.user_id == user_id,
        user_team_association.c.team_id == team_id,
    )

    result = await db.execute(stmt)
    await db.commit()

    return result.rowcount > 0
