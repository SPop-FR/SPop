from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import Column, ForeignKey, String, Table, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.enums import TeamDay
from app.db.database import Base

if TYPE_CHECKING:
    from app.models.user import User


# Table d'association entre les utilisateurs et les équipes.
user_team_association = Table(
    "sp_user_team",
    Base.metadata,
    Column(
        "user_id",
        Uuid,
        ForeignKey("sp_user.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "team_id",
        Uuid,
        ForeignKey("sp_team.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)


class Team(Base):
    """Team database model definition."""

    __tablename__ = "sp_team"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4, index=True)

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )

    day: Mapped[TeamDay] = mapped_column(
        String(20),
        nullable=False,
        unique=True,
    )

    members: Mapped[list["User"]] = relationship(
        secondary=user_team_association,
        back_populates="teams",
    )
