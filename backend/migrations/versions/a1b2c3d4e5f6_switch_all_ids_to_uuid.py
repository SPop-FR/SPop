"""switch all ids to uuid

Revision ID: a1b2c3d4e5f6
Revises: 9c9d0e311a83
Create Date: 2026-12-09 21:35:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "a1b2c3d4e5f6"
down_revision: str | Sequence[str] | None = "9c9d0e311a83"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

PK_TABLES = [
    "sp_user",
    "sp_team",
    "sp_route",
    "sp_route_step",
    "sp_maraude",
    "sp_beneficiary",
    "sp_evaluation_criterion",
    "sp_evaluation",
    "sp_item",
    "sp_encounter",
]

FOREIGN_KEYS: list[tuple[str, str, str, str | None]] = [
    ("sp_user_team", "user_id", "sp_user", "CASCADE"),
    ("sp_user_team", "team_id", "sp_team", "CASCADE"),
    ("sp_route_step", "route_id", "sp_route", "CASCADE"),
    ("sp_maraude", "team_id", "sp_team", "CASCADE"),
    ("sp_maraude", "route_id", "sp_route", None),
    ("sp_maraude", "created_by", "sp_user", None),
    ("sp_maraude", "updated_by", "sp_user", None),
    ("sp_maraude_participant", "maraude_id", "sp_maraude", "CASCADE"),
    ("sp_maraude_participant", "user_id", "sp_user", "CASCADE"),
    ("sp_beneficiary", "created_by", "sp_user", None),
    ("sp_beneficiary", "updated_by", "sp_user", None),
    ("sp_evaluation", "beneficiary_id", "sp_beneficiary", "CASCADE"),
    ("sp_evaluation", "created_by", "sp_user", None),
    ("sp_evaluation_answer", "evaluation_id", "sp_evaluation", "CASCADE"),
    ("sp_evaluation_answer", "criterion_id", "sp_evaluation_criterion", "CASCADE"),
    ("sp_encounter", "maraude_id", "sp_maraude", "CASCADE"),
    ("sp_encounter", "beneficiary_id", "sp_beneficiary", "CASCADE"),
    ("sp_encounter", "route_step_id", "sp_route_step", None),
    ("sp_encounter", "created_by", "sp_user", None),
    ("sp_encounter", "updated_by", "sp_user", None),
    ("sp_encounter_item", "encounter_id", "sp_encounter", "CASCADE"),
    ("sp_encounter_item", "item_id", "sp_item", None),
    ("sp_maraude_planned_beneficiary", "maraude_id", "sp_maraude", "CASCADE"),
    ("sp_maraude_planned_beneficiary", "beneficiary_id", "sp_beneficiary", "CASCADE"),
]


def upgrade() -> None:
    """Convert all integer primary and foreign key columns to UUID."""
    for table, col, _, _ in FOREIGN_KEYS:
        op.drop_constraint(f"{table}_{col}_fkey", table, type_="foreignkey")

    for table in PK_TABLES:
        op.alter_column(table, "id", server_default=None, existing_type=sa.Integer())
        op.alter_column(
            table,
            "id",
            type_=sa.Uuid(),
            existing_type=sa.Integer(),
            postgresql_using="lpad(to_hex(id), 32, '0')::uuid",
            server_default=sa.text("gen_random_uuid()"),
        )
        op.execute(f"DROP SEQUENCE IF EXISTS {table}_id_seq")

    for table, col, _, _ in FOREIGN_KEYS:
        op.alter_column(
            table,
            col,
            type_=sa.Uuid(),
            existing_type=sa.Integer(),
            postgresql_using=(
                f"CASE WHEN {col} IS NULL THEN NULL "
                f"ELSE lpad(to_hex({col}), 32, '0')::uuid END"
            ),
        )

    for table, col, ref_table, ondelete in FOREIGN_KEYS:
        op.create_foreign_key(
            f"{table}_{col}_fkey",
            table,
            ref_table,
            [col],
            ["id"],
            ondelete=ondelete,
        )


def downgrade() -> None:
    """Revert UUID primary and foreign key columns back to integer."""
    for table, col, _, _ in FOREIGN_KEYS:
        op.drop_constraint(f"{table}_{col}_fkey", table, type_="foreignkey")

    for table, col, _, _ in FOREIGN_KEYS:
        op.alter_column(
            table,
            col,
            type_=sa.Integer(),
            existing_type=sa.Uuid(),
            postgresql_using=(
                f"CASE WHEN {col} IS NULL THEN NULL "
                f"ELSE ('x' || right({col}::text, 8))::bit(32)::integer END"
            ),
        )

    for table in PK_TABLES:
        seq_name = f"{table}_id_seq"
        op.execute(f"CREATE SEQUENCE IF NOT EXISTS {seq_name}")
        op.alter_column(table, "id", server_default=None, existing_type=sa.Uuid())
        op.alter_column(
            table,
            "id",
            type_=sa.Integer(),
            existing_type=sa.Uuid(),
            postgresql_using="('x' || right(id::text, 8))::bit(32)::integer",
            server_default=sa.text(f"nextval('{seq_name}'::regclass)"),
        )
        op.execute(f"ALTER SEQUENCE {seq_name} OWNED BY {table}.id")
        op.execute(
            f"SELECT setval('{seq_name}', "
            f"COALESCE((SELECT MAX(id) FROM {table}), 1), "
            f"EXISTS (SELECT 1 FROM {table}))"
        )

    for table, col, ref_table, ondelete in FOREIGN_KEYS:
        op.create_foreign_key(
            f"{table}_{col}_fkey",
            table,
            ref_table,
            [col],
            ["id"],
            ondelete=ondelete,
        )
