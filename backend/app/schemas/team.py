"""Pydantic schemas for Team models."""

from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.core.enums import TeamDay, UserRole


class TeamBase(BaseModel):
    """Common fields shared by team schemas."""

    name: str = Field(..., min_length=2, max_length=100)
    description: str | None = Field(None, max_length=500)
    day: TeamDay


class TeamCreate(TeamBase):
    """Schema for creating a new team."""


class TeamUpdate(TeamBase):
    """Schema for updating an existing team."""


class TeamMemberResponse(BaseModel):
    """Schema for a user assigned to a team."""

    id: UUID
    email: EmailStr
    role: UserRole
    first_name: str
    last_name: str

    model_config = ConfigDict(from_attributes=True)


class TeamResponse(TeamBase):
    """Schema for returning a team with its members."""

    id: UUID
    members: list[TeamMemberResponse] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class UsersAssign(BaseModel):
    """Schema for assigning multiple users to a team."""

    user_ids: list[UUID] = Field(
        ...,
        min_length=1,
        description="IDs des utilisateurs à assigner",
    )
