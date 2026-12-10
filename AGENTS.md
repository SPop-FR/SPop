# SPop — Agent Registry

Outreach management app (**FastAPI + PostgreSQL** backend, **Angular 22 + Spartan/Helm UI** frontend).
This repository uses an **ICM System Map** overlay in `map/`.

## L0 Routing

| Goal | Start Here |
|---|---|
| Walk the System Map | [map/AGENTS.md](map/AGENTS.md) |
| Find what a change hits | [map/effects/CONTEXT.md](map/effects/CONTEXT.md) |
| Browse entities (nouns) | [map/objects/_index.md](map/objects/_index.md) |
| Browse flows (verbs) | [map/processes/_index.md](map/processes/_index.md) |
| Coding conventions & commands | [map/_meta/conventions.md](map/_meta/conventions.md) |
| Product specification | [Cahier_des_charges.md](Cahier_des_charges.md) |

## Integrity Rules

- Only `universe: live` (`status: verified`) cards represent implemented code; `universe: ghost` (`status: ghost`) cards track unimplemented specs from `Cahier_des_charges.md`.
- Every card uses Markdown links in `Hits:` / `Does-not-hit:` and cites `source: path:line`.
- Validate links: `python -I map/_tools/links.py .`
- Rebuild indexes: `python -I map/_tools/index.py objects objects/backend objects/frontend objects/ui-kit processes processes/backend processes/frontend`
