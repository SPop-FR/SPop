# Backend Processes — Context

FastAPI router endpoints and service logic in `backend/app/routers/` and `backend/app/services/`. See [_index.md](_index.md) for the generated list with `verified` vs `ghost` status.

## Universe Split

- **`live` (`verified`)**: [auth-flow](auth-flow.md), [user-crud](user-crud.md), [team-crud](team-crud.md), [maraude-crud](maraude-crud.md), [beneficiary-crud](beneficiary-crud.md)
- **`ghost` (spec only, not implemented)**: [anonymization](anonymization.md), [audit-trail](audit-trail.md), [brief-cr-flow](brief-cr-flow.md), [duplicate-detection](duplicate-detection.md), [item-management](item-management.md), [password-reset](password-reset.md), [reporting](reporting.md), [role-management](role-management.md), [social-evaluation](social-evaluation.md)

## Identifier convention (`live`)

FastAPI path/query parameters and Pydantic schemas carry UUID values. Authentication also parses the JWT `sub` claim as `UUID` in [deps.py](../../../backend/app/core/deps.py), then loads the user with that UUID.

## Navigation

- Generated list: [_index.md](_index.md)
- Domain models: [Backend Objects](../../objects/backend/_index.md)
- Change impact: [Effects Index](../../effects/CONTEXT.md)
