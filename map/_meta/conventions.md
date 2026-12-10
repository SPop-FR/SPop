# SPop — Coding Conventions & Dev Commands (L3)

Reference material for writing backend and frontend code in SPop.

## Key Commands

```bash
# Backend (from backend/)
uv run pytest               # Tests
uv run ruff check .         # Lint
uv run ruff check . --fix   # Auto-fix
uv run alembic upgrade head # Migrations

# Frontend (from frontend/)
npm run test                # Vitest
npm run build               # Production build

# Full stack
docker-compose up -d        # Postgres + services

# ICM System Map (from repo root)
python -I map/_tools/links.py .
python -I map/_tools/index.py objects objects/backend objects/frontend objects/ui-kit processes processes/backend processes/frontend
```

## Coding Conventions

### Backend (`backend/app/`)
- **Models** (`models/`): PascalCase classes, `__tablename__ = "sp_snake_case"`
- **Schemas** (`schemas/`): `Create` / `Update` / `Response` suffixes
- **Services** (`services/`): Async DB functions
- **Routers** (`routers/`): FastAPI routers with `require_permissions([Permission.X])`
- **Tests** (`tests/`): `tests/test_*.py` using `factories.py` and `conftest.py`

### Frontend (`frontend/src/app/`)
- **Stores** (`features/*/data/*.store.ts`): Signal-based (`rxResource`, `computed`, `signal`)
- **Components**: Standalone, `OnPush` change detection
- **Forms**: Reactive, `fb.nonNullable.group()`
- **UI**: Spartan/Helm primitives in `frontend/libs/ui/` (`HlmButton`, `HlmDialog`, etc.)
- **Permissions**: `PermissionService.has(Permission.X)` in guards and components

## Live RBAC Matrix (`backend/app/core/enums.py` & `permission.service.ts`)

| Permission | `ADMIN` | `MANAGER` | `VOLUNTEER` |
|---|---|---|---|
| `CREATE_USER` / `UPDATE_USER` / `DELETE_USER` | ✓ | | |
| `READ_USERS` | ✓ | ✓ | |
| `MANAGE_TEAMS` | ✓ | | |
| `READ_TEAMS` | ✓ | ✓ | |
| `MANAGE_MARAUDES` | ✓ | ✓ | |
| `READ_MARAUDES` | ✓ | ✓ | ✓ |
| `MANAGE_BENEFICIARIES` | ✓ | ✓ | |
| `READ_BENEFICIARIES` | ✓ | ✓ | ✓ |

Note: [Cahier_des_charges.md](../../Cahier_des_charges.md) defines `Administrateur` / `Équipe permanente` / `Bénévole` + team `référent.es`. That target model is tracked in `ghost` cards, not yet implemented in code.
