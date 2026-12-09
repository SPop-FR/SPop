from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import DateTime, String, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.enums import UserRole
from app.db.database import Base
from app.models.team import user_team_association

if TYPE_CHECKING:
    from app.models.team import Team


class User(Base):
    """User database model."""

    __tablename__ = "sp_user"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4, index=True)
    email: Mapped[str] = mapped_column(String, unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String)
    first_name: Mapped[str] = mapped_column(String)
    last_name: Mapped[str] = mapped_column(String)

    # Optional[] et nullable=True pour autoriser les valeurs nulles
    picture_path: Mapped[str | None] = mapped_column(String, nullable=True)
    has_driving_license: Mapped[bool] = mapped_column(default=False)

    is_active: Mapped[bool] = mapped_column(default=True)

    # Remplacement de is_admin par le système de rôles PBAC
    role: Mapped[str] = mapped_column(String, default=UserRole.VOLUNTEER.value)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    # Typage strict de la relation (List["Team"])
    teams: Mapped[list["Team"]] = relationship(
        secondary=user_team_association, back_populates="members"
    )
