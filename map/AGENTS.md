# SPop System Map — Agent Registry

L0 entry point for the ICM System Map in `map/`.

## Quick Start

| Goal | Go To |
|---|---|
| How to walk & universes | [CONTEXT.md](CONTEXT.md) |
| Browse nouns (entities) | [objects/_index.md](objects/_index.md) |
| Browse verbs (flows) | [processes/_index.md](processes/_index.md) |
| Find what a change hits | [effects/CONTEXT.md](effects/CONTEXT.md) |
| Card rules & schema | [_meta/schema.md](_meta/schema.md) |
| Dev conventions & RBAC | [_meta/conventions.md](_meta/conventions.md) |

## Universes & Name Collisions

Only `live` cards reflect implemented code. Never assume a `ghost` card has existing routes or UI.

| Product Term (`Cahier_des_charges.md`) | Code Term (`live`) | Status |
|---|---|---|
| `Administrateur` / `Équipe permanente` / `Bénévole` | `ADMIN` / `MANAGER` / `VOLUNTEER` (`UserRole`) | Role rename & `référent` scope are `ghost` |
| `Date de naissance ou âge` | `age_range` (`AgeRange`, no `date_of_birth`) | Exact DOB is `ghost` |
| `Fiche personnelle` (4 sections) | `Beneficiary` + `Encounter` + `Evaluation` | Profile tabs/attachments are partial/`ghost` |
| `Brief / Compte-rendu` | `Maraude` (`brief_notes`, `report_notes`) | Brief/CR UI & PDF export are `ghost` |

## Integrity Commands

```bash
python -I map/_tools/links.py .
python -I map/_tools/index.py objects objects/backend objects/frontend objects/ui-kit processes processes/backend processes/frontend
```
