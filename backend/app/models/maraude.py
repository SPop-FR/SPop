"""Maraude and participant database models."""

from datetime import date, datetime
from uuid import UUID, uuid4

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.db.database import Base


class MaraudeParticipant(Base):
    """Association table for users participating in a specific maraude."""

    __tablename__ = "sp_maraude_participant"

    maraude_id: Mapped[UUID] = mapped_column(
        Uuid,
        ForeignKey("sp_maraude.id", ondelete="CASCADE"),
        primary_key=True,
    )

    user_id: Mapped[UUID] = mapped_column(
        Uuid,
        ForeignKey("sp_user.id", ondelete="CASCADE"),
        primary_key=True,
    )

    is_leader: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
    )

    maraude: Mapped["Maraude"] = relationship(
        back_populates="participants",
    )


class Maraude(Base):
    """Maraude event database model."""

    __tablename__ = "sp_maraude"

    id: Mapped[UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid4,
        index=True,
    )

    team_id: Mapped[UUID] = mapped_column(
        Uuid,
        ForeignKey("sp_team.id", ondelete="CASCADE"),
        nullable=False,
    )

    route_id: Mapped[UUID | None] = mapped_column(
        Uuid,
        ForeignKey("sp_route.id"),
        nullable=True,
    )

    planned_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    brief_notes: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    report_notes: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    created_by: Mapped[UUID | None] = mapped_column(
        Uuid,
        ForeignKey("sp_user.id"),
        nullable=True,
    )

    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        onupdate=func.now(),
        nullable=True,
    )

    updated_by: Mapped[UUID | None] = mapped_column(
        Uuid,
        ForeignKey("sp_user.id"),
        nullable=True,
    )

    participants: Mapped[list["MaraudeParticipant"]] = relationship(
        back_populates="maraude",
        cascade="all, delete-orphan",
    )
