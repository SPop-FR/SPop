from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import DateTime, String, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base
from app.models.team import user_team_association

if TYPE_CHECKING:
    from app.models.team import Team


class User(Base):
    """User database model."""

    __tablename__ = "sp_user"

    # Values retrieved from Keycloak. Keycloak is the source of truth for these fields. Can be out of sync.
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4, index=True)
    email: Mapped[str] = mapped_column(String, unique=True, index=True)
    first_name: Mapped[str] = mapped_column(String)
    last_name: Mapped[str] = mapped_column(String)
    role: Mapped[str] = mapped_column(String)

    # Optional[] et nullable=True pour autoriser les valeurs nulles
    picture_path: Mapped[str | None] = mapped_column(String, nullable=True)
    has_driving_license: Mapped[bool] = mapped_column(default=False)

    is_active: Mapped[bool] = mapped_column(default=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    # Typage strict de la relation (List["Team"])
    teams: Mapped[list["Team"]] = relationship(
        secondary=user_team_association, back_populates="members"
    )
