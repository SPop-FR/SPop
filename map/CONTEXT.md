# SPop System Map — Context (L1)

How to read and navigate the System Map.

## Universes

- **`live`** (`status: verified`): Implemented in `backend/` or `frontend/`. Safe to cite and extend.
- **`ghost`** (`status: ghost`): Specified in [Cahier_des_charges.md](../Cahier_des_charges.md) but **not yet implemented** in code. Useful as a roadmap, never treat as existing API/UI.
- **`leftover`**: Legacy/unmaintained code (e.g., [scripts/seed.py](../scripts/seed.py) still passing `is_admin=True`).

## Card Types

- **Objects (Nouns)** — [objects/CONTEXT.md](objects/CONTEXT.md): SQLAlchemy models, Angular Signal stores/services, Spartan/Helm UI primitives.
- **Processes (Verbs)** — [processes/CONTEXT.md](processes/CONTEXT.md): FastAPI routers/services and Angular feature journeys.
- **Effects (Impact)** — [effects/CONTEXT.md](effects/CONTEXT.md): Maps source files → cards → ripple cards + external consumers.

## Walking the Map

1. **Understand an entity**: Open [objects/_index.md](objects/_index.md) → domain `_index.md` → card.
2. **Trace a change**: Open [effects/CONTEXT.md](effects/CONTEXT.md) → find the file → check `Hits:` and external consumers.
3. **Add or update a card**: Copy from `_templates/`, follow [_meta/schema.md](_meta/schema.md), use Markdown links in `Hits:` / `Does-not-hit:`, then run `index.py` and `links.py`.

## Schema Deviations (Intentional)

- **Compact 5-section cards**: Cards use `Summary`, `Source`, `Why`, `Hits:`, and `Does-not-hit:` (defined in [_meta/schema.md](_meta/schema.md)) instead of the full 7-section `icm-architect` template so every card stays scannable in ~20–30 lines.
- **Verification**: `status: verified` cards are checked via `source: path:line` citations and `python -I map/_tools/links.py` rather than per-card commit/date stamps.

## Cross-cutting UUID convention (`live`)

Primary and foreign-key identifiers are UUIDs across the database, Pydantic API schemas, and Angular models. The Alembic migration [a1b2c3d4e5f6_switch_all_ids_to_uuid.py](../backend/migrations/versions/a1b2c3d4e5f6_switch_all_ids_to_uuid.py) converts integer IDs and their foreign keys, and preserves them in downgrade mode. Angular receives IDs as `string`; backend JWT subjects are parsed with `uuid.UUID`.
