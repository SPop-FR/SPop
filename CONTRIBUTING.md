# Contributing to SPop

Guidelines for humans and AI agents working on this codebase.

## Before You Start

1. **Read the map**: [map/AGENTS.md](map/AGENTS.md) → routes to relevant context
2. **Check effects**: [map/effects/CONTEXT.md](map/effects/CONTEXT.md) — what does your change hit?
3. **Follow patterns**: [map/_meta/conventions.md](map/_meta/conventions.md) and copy the nearest similar feature (`beneficiaries` → `users` → `teams` → `maraudes`)

## Development Workflow

### 1. Create a Branch
```bash
git checkout -b feature/short-description
# or
git checkout -b fix/short-description
```

### 2. Make Changes
- Follow [map/_meta/conventions.md](map/_meta/conventions.md) (or route via [backend/AGENTS.md](backend/AGENTS.md) / [frontend/AGENTS.md](frontend/AGENTS.md))
- Update `map/` cards per [map/_meta/schema.md](map/_meta/schema.md) when adding models, endpoints, stores, or pages

### 3. Validate
```bash
# Backend
cd backend && uv run ruff check . && uv run pytest

# Frontend
cd frontend && npm run test && npm run build

# ICM System Map (from repo root)
python -I map/_tools/links.py .
python -I map/_tools/index.py objects objects/backend objects/frontend objects/ui-kit processes processes/backend processes/frontend
```

### 4. Commit
```bash
git add -A
git commit -m "feat: add beneficiary export

- Add export endpoint to beneficiaries router
- Add export action to BeneficiaryStore
- Update map/objects/backend/beneficiary.md
- Update map/processes/backend/beneficiary-crud.md"
```

Commit types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `map`.

## Standards & Checklists

- **Coding conventions & RBAC**: [map/_meta/conventions.md](map/_meta/conventions.md)
- **ICM card schema**: [map/_meta/schema.md](map/_meta/schema.md)

### Adding a Feature

- [ ] Backend model (if new entity), schema (`Create`/`Update`/`Response`), service, router + `require_permissions`, and pytest tests
- [ ] Frontend model + mapper, service, Signal store, form component, page component, and route registration in `app.routes.ts`
- [ ] Map: object/process card(s), `map/effects/CONTEXT.md`, rebuild indexes, and `python -I map/_tools/links.py .` passes
- [ ] All tests and lint pass

### Permission Changes

1. Update `backend/app/core/enums.py` (`Permission` enum) and `backend/app/core/security.py` (`ROLE_PERMISSIONS` / `require_permissions`)
2. Update `frontend/src/app/core/models/permission.model.ts` and `frontend/src/app/core/services/permission.service.ts`
3. Update affected route guards and `map/` cards (`map/_meta/conventions.md` RBAC table, `permission-service.md`, `role-management.md`)

## Database Migrations

```bash
cd backend
uv run alembic revision --autogenerate -m "add column X to Y"
# Review generated file in migrations/versions/
uv run alembic upgrade head
```

## AI Agent Notes

- This repo uses an **ICM System Map** in `map/` — start at [AGENTS.md](AGENTS.md)
- [CLAUDE.md](CLAUDE.md) and [GEMINI.md](GEMINI.md) are one-line pointers to [AGENTS.md](AGENTS.md)
- [backend/AGENTS.md](backend/AGENTS.md) and [frontend/AGENTS.md](frontend/AGENTS.md) provide local routing
