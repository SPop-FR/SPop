"""Maraude and participant database models."""

from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.db.database import Base


class MaraudeParticipant(Base):
    """Association table for users participating in a specific maraude."""

    __tablename__ = "sp_maraude_participant"

    maraude_id: Mapped[int] = mapped_column(
        ForeignKey("sp_maraude.id", ondelete="CASCADE"),
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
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

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    team_id: Mapped[int] = mapped_column(
        ForeignKey("sp_team.id", ondelete="CASCADE"),
        nullable=False,
    )

    route_id: Mapped[int | None] = mapped_column(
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

    created_by: Mapped[int | None] = mapped_column(
        ForeignKey("sp_user.id"),
        nullable=True,
    )

    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        onupdate=func.now(),
        nullable=True,
    )

    updated_by: Mapped[int | None] = mapped_column(
        ForeignKey("sp_user.id"),
        nullable=True,
    )

    participants: Mapped[list["MaraudeParticipant"]] = relationship(
        back_populates="maraude",
        cascade="all, delete-orphan",
    )
