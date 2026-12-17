"""Pydantic schemas for User models."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.core.enums import Permission


class UserCreateAdmin(BaseModel):
    """Schema for creating a new user with admin privileges."""

    id: UUID
    email: EmailStr
    role: str
    first_name: str = Field(min_length=2, max_length=50)
    last_name: str = Field(min_length=2, max_length=50)
    has_driving_license: bool = False


class UserResponse(BaseModel):
    """Schema for returning user data securely."""

    # Indicate that this model can be populated from ORM objects
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    role: str
    first_name: str
    last_name: str
    is_active: bool
    has_driving_license: bool
    picture_path: str | None = None
    created_at: datetime | None = None


class CurrentUserResponse(UserResponse):
    """Schema for returning the current authenticated user's data."""

    permissions: list[Permission]


class UserUpdateBase(BaseModel):
    """Schema for updating an existing user."""

    role: str
    has_driving_license: bool = False
    is_active: bool = True


class UserUpdate(UserUpdateBase):
    """Schema for updating an existing user."""

    email: EmailStr
    first_name: str = Field(min_length=2, max_length=50)
    last_name: str = Field(min_length=2, max_length=50)
