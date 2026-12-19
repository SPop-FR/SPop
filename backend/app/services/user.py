from collections.abc import Sequence
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.user import UserCreateAdmin, UserUpdate, UserUpdateBase


async def get_user_by_email(db: AsyncSession, email: str) -> User | None:
    stmt = select(User).where(User.email == email)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def get_user_by_id(db: AsyncSession, user_id: UUID) -> User | None:
    stmt = select(User).where(User.id == user_id)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def get_users(db: AsyncSession, skip: int = 0, limit: int = 50) -> Sequence[User]:
    stmt = select(User).offset(skip).limit(limit)
    result = await db.execute(stmt)
    return result.scalars().all()


async def create_user(db: AsyncSession, user_in: UserCreateAdmin) -> User:
    db_user = User(**user_in.model_dump())
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)

    return db_user


async def delete_user(db: AsyncSession, user: User) -> None:
    """Delete a user from the database."""
    await db.delete(user)
    await db.commit()


async def update_user_base(
    db: AsyncSession,
    user: User,
    user_in: UserUpdateBase,
) -> User:
    """Update an existing user."""

    user.role = user_in.role
    user.has_driving_license = user_in.has_driving_license
    user.is_active = user_in.is_active

    await db.commit()

    return user


async def update_user(
    db: AsyncSession,
    user: User,
    user_in: UserUpdate,
) -> User:
    """Update an existing user."""

    user.email = user_in.email
    user.role = user_in.role
    user.first_name = user_in.first_name
    user.last_name = user_in.last_name
    user.has_driving_license = user_in.has_driving_license
    user.is_active = user_in.is_active

    await db.commit()

    return user


async def update_user_role(
    db: AsyncSession,
    user: User,
    role: str,
) -> User:
    """Update an existing user's role."""
    user.role = role
    await db.commit()

    return user
