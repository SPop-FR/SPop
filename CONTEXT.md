# SPop — Workspace Context (L1)

## Top-Level Layout

```
SPop/
├─ AGENTS.md                # L0 entry point
├─ CLAUDE.md                # Pointer to AGENTS.md
├─ GEMINI.md                # Pointer to AGENTS.md
├─ CONTRIBUTING.md          # Developer workflow & PR checklist
├─ Makefile                 # Common dev, test, lint, and map targets
├─ README.md                # Project overview & quick start
├─ Cahier_des_charges.md    # Product specification (source for ghost cards)
├─ backend/                 # FastAPI + SQLAlchemy + Alembic + Pytest (see backend/AGENTS.md)
├─ frontend/                # Angular 22 + Signal stores + Spartan/Helm UI (see frontend/AGENTS.md)
├─ scripts/                 # Standalone DB scripts (seed.py)
└─ map/                     # ICM System Map overlay (catalog, cards, effects)
```

## Where to Go Next

- **Navigate the codebase map**: [map/CONTEXT.md](map/CONTEXT.md)
- **Check ripple effects before editing**: [map/effects/CONTEXT.md](map/effects/CONTEXT.md)
- **Card format & universes**: [map/_meta/schema.md](map/_meta/schema.md)
- **Dev commands & coding patterns**: [map/_meta/conventions.md](map/_meta/conventions.md)
