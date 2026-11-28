"""add beneficiary status and alert level

Revision ID: 157caeeb8dce
Revises: 5a731d1d3cfb
Create Date: 2026-09-29 23:54:05.753174

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "157caeeb8dce"
down_revision: str | Sequence[str] | None = "5a731d1d3cfb"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        "sp_beneficiary",
        sa.Column(
            "status",
            sa.Enum(
                "active",
                "inactive",
                name="beneficiary_status",
                native_enum=False,
                create_constraint=True,
            ),
            nullable=False,
        ),
    )

    op.alter_column(
        "sp_beneficiary",
        "alert_flag",
        existing_type=sa.VARCHAR(),
        nullable=False,
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.alter_column(
        "sp_beneficiary",
        "alert_flag",
        existing_type=sa.VARCHAR(),
        nullable=True,
    )
    op.drop_column("sp_beneficiary", "status")
