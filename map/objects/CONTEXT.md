# Objects — Context

Object cards represent stable nouns in the codebase. Browse each domain via its generated `_index.md`:

- [Backend Models](backend/_index.md) — SQLAlchemy models in `backend/app/models/` ([backend/CONTEXT.md](backend/CONTEXT.md))
- [Frontend Stores & Services](frontend/_index.md) — Signal stores and core services ([frontend/CONTEXT.md](frontend/CONTEXT.md))
- [UI Kit](ui-kit/_index.md) — Spartan/Helm factory primitives in `frontend/libs/ui/` ([ui-kit/CONTEXT.md](ui-kit/CONTEXT.md))

## Conventions

- All files use `kebab-case.md` per [schema.md](../_meta/schema.md).
- `Hits:` links to processes that read/write this object; `Does-not-hit:` links to sibling objects not touched.
