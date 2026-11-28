"""replace beneficiary age and gender

Revision ID: 9c9d0e311a83
Revises: 157caeeb8dce
Create Date: 2026-10-06 01:43:16.489587

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

from app.core.enums import AgeRange, Gender

# revision identifiers, used by Alembic.
revision: str = "9c9d0e311a83"
down_revision: str | Sequence[str] | None = "157caeeb8dce"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""

    op.drop_column("sp_beneficiary", "birth_date_or_age")
    op.drop_column("sp_beneficiary", "gender")

    op.add_column(
        "sp_beneficiary",
        sa.Column(
            "age_range",
            sa.Enum(
                AgeRange,
                name="age_range",
                native_enum=False,
                create_constraint=True,
                values_callable=lambda enum: [item.value for item in enum],
            ),
            nullable=False,
            server_default=AgeRange.UNKNOWN.value,
        ),
    )

    op.add_column(
        "sp_beneficiary",
        sa.Column(
            "gender",
            sa.Enum(
                Gender,
                name="gender",
                native_enum=False,
                create_constraint=True,
                values_callable=lambda enum: [item.value for item in enum],
            ),
            nullable=False,
            server_default=Gender.UNKNOWN.value,
        ),
    )


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_column("sp_beneficiary", "gender")
    op.drop_column("sp_beneficiary", "age_range")

    op.add_column(
        "sp_beneficiary",
        sa.Column(
            "gender",
            sa.String(),
            nullable=True,
        ),
    )

    op.add_column(
        "sp_beneficiary",
        sa.Column(
            "birth_date_or_age",
            sa.String(),
            nullable=True,
        ),
    )
