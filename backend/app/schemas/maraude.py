"""Pydantic schemas for Maraude models."""

from datetime import date
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class MaraudeBase(BaseModel):
    """Common fields shared by maraude schemas."""

    team_id: UUID
    route_id: UUID | None = None
    planned_date: date
    brief_notes: str | None = None


class MaraudeCreate(MaraudeBase):
    """Schema for creating a maraude."""

    participant_ids: list[UUID] = Field(
        default_factory=list,
        description="IDs des bénévoles participant à la maraude",
    )


class MaraudeParticipantResponse(BaseModel):
    """Schema for a maraude participant."""

    user_id: UUID
    is_leader: bool

    model_config = ConfigDict(from_attributes=True)


class MaraudeResponse(MaraudeBase):
    """Schema for returning a maraude."""

    id: UUID
    participants: list[MaraudeParticipantResponse] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)
