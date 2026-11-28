"""Encounters, items, and planned beneficiaries models."""

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    Time,
)
from sqlalchemy.sql import func

from app.db.database import Base


class Item(Base):
    """Inventory items for distribution."""

    __tablename__ = "sp_item"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    stock_quantity = Column(Integer, nullable=False, default=0)
    is_active = Column(Boolean, nullable=False, default=True)


class Encounter(Base):
    """Record of a meeting with a beneficiary during a maraude."""

    __tablename__ = "sp_encounter"

    id = Column(Integer, primary_key=True, index=True)
    maraude_id = Column(
        Integer, ForeignKey("sp_maraude.id", ondelete="CASCADE"), nullable=False
    )
    beneficiary_id = Column(
        Integer, ForeignKey("sp_beneficiary.id", ondelete="CASCADE"), nullable=False
    )
    route_step_id = Column(Integer, ForeignKey("sp_route_step.id"), nullable=True)

    time = Column(Time, nullable=True)
    contact_status = Column(String, nullable=True)
    actions_taken = Column(Text, nullable=True)
    priority = Column(String, nullable=True)
    comments = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    created_by = Column(Integer, ForeignKey("sp_user.id"), nullable=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), nullable=True)
    updated_by = Column(Integer, ForeignKey("sp_user.id"), nullable=True)


class EncounterItem(Base):
    """Association table for items given during an encounter."""

    __tablename__ = "sp_encounter_item"

    encounter_id = Column(
        Integer, ForeignKey("sp_encounter.id", ondelete="CASCADE"), primary_key=True
    )
    item_id = Column(Integer, ForeignKey("sp_item.id"), primary_key=True)
    quantity = Column(Integer, nullable=False, default=1)


class MaraudePlannedBeneficiary(Base):
    """Association table for beneficiaries planned to be seen during a maraude."""

    __tablename__ = "sp_maraude_planned_beneficiary"

    maraude_id = Column(
        Integer, ForeignKey("sp_maraude.id", ondelete="CASCADE"), primary_key=True
    )
    beneficiary_id = Column(
        Integer, ForeignKey("sp_beneficiary.id", ondelete="CASCADE"), primary_key=True
    )
