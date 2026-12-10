# Backend — Agent Registry

Local routing for `backend/`. See [AGENTS.md](../AGENTS.md) for the root entry point and [conventions.md](../map/_meta/conventions.md) for coding conventions, RBAC matrix, and CLI commands.

## Quick Routes

| Goal | Go To |
|---|---|
| Understand models (nouns) | [map/objects/backend/_index.md](../map/objects/backend/_index.md) |
| Understand flows (verbs) | [map/processes/backend/_index.md](../map/processes/backend/_index.md) |
| Check change impact | [map/effects/CONTEXT.md](../map/effects/CONTEXT.md) |
| Coding rules & commands | [map/_meta/conventions.md](../map/_meta/conventions.md) |

## Layout

```
backend/
├─ app/
│  ├─ models/       # 6 model modules / 12 SQLAlchemy models (source of truth for nouns)
│  ├─ routers/      # 5 FastAPI routers (auth, users, teams, maraudes, beneficiaries)
│  ├─ services/     # Async business logic
│  ├─ schemas/      # Pydantic Create/Update/Response schemas
│  ├─ core/         # config.py, security.py, deps.py, enums.py
│  └─ db/           # database.py (async session, Base)
├─ tests/           # Pytest suite + factories.py + conftest.py
└─ migrations/      # Alembic revisions
```

## Key Files

| File | Role |
|---|---|
| [enums.py](app/core/enums.py) | `UserRole`, `Permission`, `TeamDay`, `AgeRange`, `Gender`, `AlertLevel`, `BeneficiaryStatus` |
| [security.py](app/core/security.py) | JWT, bcrypt hashing, `ROLE_PERMISSIONS`, `require_permissions` |
| [database.py](app/db/database.py) | Async session factory and `Base` metadata |
| [models/__init__.py](app/models/__init__.py) | Exports all models for Alembic |
| [factories.py](tests/factories.py) | FactoryBoy factories for test data |
| [conftest.py](tests/conftest.py) | Pytest fixtures (`db`, `client`, auth headers) |

Update `map/` cards and rebuild indexes (`_tools/index.py`) when adding models or endpoints.
