from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# Revision identifiers, used by Alembic.
revision: str = "ddf35ade580b"
down_revision: str | Sequence[str] | None = "d6c15b5a542f"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Replace the is_admin column with a role column."""
    op.add_column(
        "sp_user",
        sa.Column(
            "role",
            sa.String(),
            server_default="volunteer",
            nullable=False,
        ),
    )

    user_table = sa.table(
        "sp_user",
        sa.column("is_admin", sa.Boolean()),
        sa.column("role", sa.String()),
    )

    op.execute(
        user_table.update().where(user_table.c.is_admin.is_(True)).values(role="admin")
    )

    op.drop_column("sp_user", "is_admin")


def downgrade() -> None:
    """Restore the is_admin column from the role column."""
    op.add_column(
        "sp_user",
        sa.Column(
            "is_admin",
            sa.Boolean(),
            server_default=sa.text("false"),
            nullable=False,
        ),
    )

    user_table = sa.table(
        "sp_user",
        sa.column("is_admin", sa.Boolean()),
        sa.column("role", sa.String()),
    )

    op.execute(
        user_table.update().where(user_table.c.role == "admin").values(is_admin=True)
    )

    op.drop_column("sp_user", "role")
