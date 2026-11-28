"""Application enumerations for roles, permissions, and team days."""

from enum import StrEnum


class UserRole(StrEnum):
    """Enum for user roles, used for access control in the application."""

    ADMIN = "admin"
    MANAGER = "manager"
    VOLUNTEER = "volunteer"


class Permission(StrEnum):
    """Enum for user permissions, used for access control in the application."""

    CREATE_USER = "create_user"
    READ_USERS = "read_users"
    UPDATE_USER = "update_user"
    DELETE_USER = "delete_user"

    READ_TEAMS = "read_teams"
    MANAGE_TEAMS = "manage_teams"

    READ_MARAUDES = "read_maraudes"
    MANAGE_MARAUDES = "manage_maraudes"

    READ_BENEFICIARIES = "read_beneficiaries"
    MANAGE_BENEFICIARIES = "manage_beneficiaries"


class TeamDay(StrEnum):
    """Days on which a maraude team can operate."""

    MONDAY = "monday"
    TUESDAY = "tuesday"
    WEDNESDAY = "wednesday"
    THURSDAY = "thursday"
    FRIDAY = "friday"
    SATURDAY = "saturday"
    SUNDAY = "sunday"


class Gender(StrEnum):
    """Gender values associated with a beneficiary."""

    MALE = "male"
    FEMALE = "female"
    UNKNOWN = "unknown"


class AgeRange(StrEnum):
    """Age ranges associated with a beneficiary."""

    UNDER_18 = "under_18"
    FROM_18_TO_25 = "18_25"
    FROM_26_TO_40 = "26_40"
    FROM_41_TO_60 = "41_60"
    OVER_60 = "over_60"
    UNKNOWN = "unknown"


class AlertLevel(StrEnum):
    """Alert level associated with a beneficiary."""

    NONE = "none"
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class BeneficiaryStatus(StrEnum):
    """Lifecycle status of a beneficiary."""

    ACTIVE = "active"
    INACTIVE = "inactive"
