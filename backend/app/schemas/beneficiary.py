"""Pydantic schemas for Beneficiary models."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.core.enums import AgeRange, AlertLevel, BeneficiaryStatus, Gender


class BeneficiaryCreate(BaseModel):
    """Schema for creating a beneficiary."""

    firstname: str = Field(min_length=2, max_length=50)
    lastname: str = Field(min_length=2, max_length=50)
    age_range: AgeRange = Field(default=AgeRange.UNKNOWN)
    gender: Gender = Field(default=Gender.UNKNOWN)
    usual_location: str = Field(min_length=2, max_length=255)
    physical_description: str | None = Field(default=None, max_length=1000)
    alert_flag: AlertLevel = Field(default=AlertLevel.NONE)


class BeneficiaryUpdate(BaseModel):
    """Schema for updating a beneficiary."""

    firstname: str = Field(min_length=2, max_length=50)
    lastname: str = Field(min_length=2, max_length=50)
    age_range: AgeRange = Field(default=AgeRange.UNKNOWN)
    gender: Gender = Field(default=Gender.UNKNOWN)
    usual_location: str = Field(min_length=2, max_length=255)
    physical_description: str | None = Field(default=None, max_length=1000)
    alert_flag: AlertLevel = Field(default=AlertLevel.NONE)
    status: BeneficiaryStatus = Field(default=BeneficiaryStatus.ACTIVE)


class BeneficiaryResponse(BaseModel):
    """Schema for returning beneficiary data."""

    id: UUID
    firstname: str
    lastname: str
    age_range: AgeRange
    gender: Gender
    usual_location: str
    physical_description: str | None
    alert_flag: AlertLevel
    status: BeneficiaryStatus
    created_at: datetime
    created_by: UUID | None
    updated_at: datetime | None
    updated_by: UUID | None

    model_config = ConfigDict(from_attributes=True)
