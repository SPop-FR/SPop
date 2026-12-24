"""change age range values

Revision ID: c235cea5c59d
Revises: 3a0a77395656
Create Date: 2026-12-23 16:46:03.443974

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c235cea5c59d'
down_revision: Union[str, Sequence[str], None] = '3a0a77395656'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Rename the stored age range values."""
    op.drop_constraint("age_range", "sp_beneficiary", type_="check")
    op.alter_column(
        "sp_beneficiary",
        "age_range",
        existing_type=sa.String(length=8),
        type_=sa.String(length=13),
        existing_nullable=False,
        existing_server_default=sa.text("'unknown'::character varying"),
    )
    op.execute(
        sa.text(
            """
            UPDATE sp_beneficiary
            SET age_range = CASE age_range
                WHEN '18_25' THEN 'from_18_to_25'
                WHEN '26_40' THEN 'from_26_to_40'
                WHEN '41_60' THEN 'from_41_to_60'
                ELSE age_range
            END
            """
        )
    )
    op.create_check_constraint(
        "age_range",
        "sp_beneficiary",
        "age_range IN ('under_18', 'from_18_to_25', 'from_26_to_40', "
        "'from_41_to_60', 'over_60', 'unknown')",
    )


def downgrade() -> None:
    """Restore the previous age range values."""
    op.drop_constraint("age_range", "sp_beneficiary", type_="check")
    op.execute(
        sa.text(
            """
            UPDATE sp_beneficiary
            SET age_range = CASE age_range
                WHEN 'from_18_to_25' THEN '18_25'
                WHEN 'from_26_to_40' THEN '26_40'
                WHEN 'from_41_to_60' THEN '41_60'
                ELSE age_range
            END
            """
        )
    )
    op.alter_column(
        "sp_beneficiary",
        "age_range",
        existing_type=sa.String(length=13),
        type_=sa.String(length=8),
        existing_nullable=False,
        existing_server_default=sa.text("'unknown'::character varying"),
    )
    op.create_check_constraint(
        "age_range",
        "sp_beneficiary",
        "age_range IN ('under_18', '18_25', '26_40', '41_60', 'over_60', 'unknown')",
    )
