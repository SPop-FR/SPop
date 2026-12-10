# SPop — Outreach Management Platform

Full-stack application for managing outreach teams (maraudes), beneficiaries, and encounters.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        SPop System                          │
├──────────────────────────┬──────────────────────────────────┤
│      Backend (FastAPI)   │     Frontend (Angular 22)        │
├──────────────────────────┼──────────────────────────────────┤
│  Models (SQLAlchemy)     │  Signal Stores (RxJS)            │
│  Routers (REST)          │  Components (Spartan/Helm)       │
│  Services (Logic)        │  Services (HTTP)                 │
│  Schemas (Pydantic)      │  Models/Mappers (TypeScript)     │
│  Auth (JWT + PBAC)       │  Guards + PermissionService      │
└──────────────────────────┴──────────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|---|---|
| **API** | FastAPI, SQLAlchemy 2.0, PostgreSQL 18, Alembic |
| **Auth** | JWT, Passlib/bcrypt, Permission-Based Access Control |
| **Frontend** | Angular 22, Signals, RxJS, Spartan/Helm UI |
| **Styling** | Tailwind CSS 4, class-variance-authority |
| **Testing** | Pytest (backend), Vitest (frontend) |
| **Linting** | Ruff (Python), Prettier (TS) |
| **Package Mgmt** | uv (Python), npm (Node) |
| **Container** | Docker Compose |

## Quick Start

```bash
# 1. Start database
docker-compose up -d postgres

# 2. Backend
cd backend
uv sync --group dev
uv run alembic upgrade head
uv run uvicorn app.main:app --reload

# 3. Frontend (new terminal)
cd frontend
npm install
npm run start
```

## Project Structure

```
SPop/
├─ backend/
│  ├─ app/
│  │  ├─ models/       # 6 domain models
│  │  ├─ routers/      # 5 REST routers
│  │  ├─ services/     # Business logic
│  │  ├─ schemas/      # Request/Response contracts
│  │  ├─ core/         # Config, Security, Dependencies
│  │  └─ db/           # Session, Base
│  ├─ tests/           # 6 test modules + factories
│  └─ migrations/      # 10 Alembic revisions
├─ frontend/
│  ├─ src/app/
│  │  ├─ core/         # Auth, Permissions, Layout, Guards
│  │  ├─ features/
│  │  │  ├─ auth/              # Login
│  │  │  ├─ beneficiaries/     # List, Profile, Form
│  │  │  └─ admin/
│  │  │     ├─ users/          # CRUD + Roles
│  │  │     ├─ teams/          # CRUD + Member assignment
│  │  │     └─ maraudes/       # CRUD + Participants
│  ├─ libs/ui/                 # Spartan/Helm UI primitives
│  └─ (Angular config)
├─ map/                # ICM System Map (AI catalog)
└─ docker-compose.yml
```

## Domain Model

```
User ◄──────────► Team ◄──────────► Maraude ◄──────────► Encounter ◄──────────► Beneficiary
     (roles)          (day)            (date, route)           (time, items)         (demographics)
                           ▲
                           │
                      Route (steps)
```

- **User**: Volunteer/Admin/Manager with RBAC roles
- **Team**: Fixed day (Mon–Sun), many users, owns maraudes
- **Route**: Named path with ordered steps
- **Maraude**: Outreach session (team + date + route + participants)
- **Encounter**: Meeting record (maraude + beneficiary + time + actions + items)
- **Beneficiary**: Person with demographics, status, alert level

## Permissions (PBAC)

| Role | Users | Teams | Maraudes | Beneficiaries |
|---|---|---|---|---|
| **ADMIN** | CRUD | CRUD | CRUD | CRUD |
| **MANAGER** | Read | Read | CRUD | CRUD |
| **VOLUNTEER** | — | — | Read | Read |

## AI-Friendly Features

- **ICM System Map** (`map/`) — Object/Process catalog with change-impact index
- **AGENTS.md** (`CLAUDE.md`, `GEMINI.md`) — L0 routing to System Map and [map/_meta/conventions.md](map/_meta/conventions.md)
- **Module AGENTS.md** — Per-directory routing for agents
- **Consistent patterns** — Copy nearest feature to add new ones

## Development

```bash
# Backend
cd backend
uv run pytest              # Tests
uv run ruff check .        # Lint
uv run ruff check . --fix  # Auto-fix
uv run alembic revision --autogenerate -m "msg"

# Frontend
cd frontend
npm run test               # Vitest
npm run build              # Production build

# Map validation (from repo root)
python -I map/_tools/links.py .     # Check all references
python -I map/_tools/index.py objects objects/backend objects/frontend objects/ui-kit processes processes/backend processes/frontend
```

## Environment

| Variable | Description |
|---|---|
| `DATABASE_URL` | Postgres connection (asyncpg) |
| `SECRET_KEY` | JWT signing key (32 bytes hex) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token TTL |
| `CORS_ORIGINS` | Allowed frontend origins |

## License

Internal project — SPop team.