"""Beneficiary and social evaluation database models."""

from uuid import uuid4

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    Uuid,
)
from sqlalchemy.sql import func

from app.core.enums import AgeRange, AlertLevel, BeneficiaryStatus, Gender
from app.db.database import Base


class Beneficiary(Base):
    """Beneficiary database model."""

    __tablename__ = "sp_beneficiary"

    id = Column(Uuid, primary_key=True, default=uuid4, index=True)
    firstname = Column(String, nullable=False)
    lastname = Column(String, nullable=False)
    age_range = Column(
        Enum(
            *[item.value for item in AgeRange],
            name="age_range",
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
        default=AgeRange.UNKNOWN,
    )
    gender = Column(
        Enum(
            *[item.value for item in Gender],
            name="gender",
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
        default=Gender.UNKNOWN,
    )
    usual_location = Column(String, nullable=False)
    physical_description = Column(Text, nullable=True)
    alert_flag = Column(
        Enum(
            AlertLevel,
            name="alert_level",
            native_enum=False,
            create_constraint=True,
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=AlertLevel.NONE,
    )

    status = Column(
        Enum(
            BeneficiaryStatus,
            name="beneficiary_status",
            native_enum=False,
            create_constraint=True,
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=BeneficiaryStatus.ACTIVE,
    )

    created_at = Column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    created_by = Column(Uuid, ForeignKey("sp_user.id"), nullable=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), nullable=True)
    updated_by = Column(Uuid, ForeignKey("sp_user.id"), nullable=True)


class EvaluationCriterion(Base):
    """Dynamic criteria for social evaluations (managed by admins)."""

    __tablename__ = "sp_evaluation_criterion"

    id = Column(Uuid, primary_key=True, default=uuid4, index=True)
    name = Column(String, nullable=False)
    field_type = Column(String, nullable=False)
    options = Column(Text, nullable=True)
    order_index = Column(Integer, nullable=False, default=0)
    is_active = Column(Boolean, nullable=False, default=True)


class Evaluation(Base):
    """An evaluation session for a beneficiary."""

    __tablename__ = "sp_evaluation"

    id = Column(Uuid, primary_key=True, default=uuid4, index=True)
    beneficiary_id = Column(
        Uuid, ForeignKey("sp_beneficiary.id", ondelete="CASCADE"), nullable=False
    )
    permanent_team_notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    created_by = Column(Uuid, ForeignKey("sp_user.id"), nullable=True)


class EvaluationAnswer(Base):
    """Answers to the dynamic evaluation criteria."""

    __tablename__ = "sp_evaluation_answer"

    evaluation_id = Column(
        Uuid, ForeignKey("sp_evaluation.id", ondelete="CASCADE"), primary_key=True
    )
    criterion_id = Column(
        Uuid,
        ForeignKey("sp_evaluation_criterion.id", ondelete="CASCADE"),
        primary_key=True,
    )
    answer_value = Column(Text, nullable=True)
