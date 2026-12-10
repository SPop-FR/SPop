# Effects — Change Impact Index

Answers: **"If I change X, what else breaks?"**
Maps source files → cards → live ripple cards (and separately notes `ghost` spec cards and external consumers).

---

## Backend Models

### `backend/app/models/user.py`
- Card: [user](../objects/backend/user.md)
- Live hits: [auth-flow](../processes/backend/auth-flow.md), [user-crud](../processes/backend/user-crud.md), [team-crud](../processes/backend/team-crud.md), [maraude-crud](../processes/backend/maraude-crud.md)
- Ghost hits: [role-management](../processes/backend/role-management.md), [password-reset](../processes/backend/password-reset.md)
- External consumer: [seed.py](../../scripts/seed.py) (leftover: still passes removed `is_admin=True` kwarg)

### `backend/app/models/team.py`
- Card: [team](../objects/backend/team.md)
- Live hits: [team-crud](../processes/backend/team-crud.md), [maraude-crud](../processes/backend/maraude-crud.md), [user-crud](../processes/backend/user-crud.md)
- Ghost hits: [team-page](../processes/frontend/team-page.md)

### `backend/app/models/maraude.py`
- Card: [maraude](../objects/backend/maraude.md)
- Live hits: [maraude-crud](../processes/backend/maraude-crud.md)
- Ghost hits: [brief-cr-flow](../processes/backend/brief-cr-flow.md), [reporting](../processes/backend/reporting.md)

### `backend/app/models/beneficiary.py`
- Cards: [beneficiary](../objects/backend/beneficiary.md), [evaluation-criterion](../objects/backend/evaluation-criterion.md), [evaluation](../objects/backend/evaluation.md), [evaluation-answer](../objects/backend/evaluation-answer.md)
- Live hits: [beneficiary-crud](../processes/backend/beneficiary-crud.md)
- Ghost hits: [brief-cr-flow](../processes/backend/brief-cr-flow.md), [duplicate-detection](../processes/backend/duplicate-detection.md), [social-evaluation](../processes/backend/social-evaluation.md), [reporting](../processes/backend/reporting.md), [anonymization](../processes/backend/anonymization.md), [audit-trail](../processes/backend/audit-trail.md)

### `backend/app/models/route.py`
- Card: [route](../objects/backend/route.md)
- Live hits: [maraude-crud](../processes/backend/maraude-crud.md)
- Ghost hits: [brief-cr-flow](../processes/backend/brief-cr-flow.md), [team-page](../processes/frontend/team-page.md)

### `backend/app/models/encounter.py`
- Cards: [encounter](../objects/backend/encounter.md), [item](../objects/backend/item.md), [encounter-item](../objects/backend/encounter-item.md), [maraude-planned-beneficiary](../objects/backend/maraude-planned-beneficiary.md)
- Live hits: [beneficiary-crud](../processes/backend/beneficiary-crud.md)
- Ghost hits: [brief-cr-flow](../processes/backend/brief-cr-flow.md), [item-management](../processes/backend/item-management.md), [social-evaluation](../processes/backend/social-evaluation.md), [reporting](../processes/backend/reporting.md), [anonymization](../processes/backend/anonymization.md), [audit-trail](../processes/backend/audit-trail.md), [team-page](../processes/frontend/team-page.md)

---

## Backend Routers

### `backend/app/routers/auth.py`
- Card: [auth-flow](../processes/backend/auth-flow.md) (live), [password-reset](../processes/backend/password-reset.md) (ghost)
- Live hits: [user](../objects/backend/user.md)

### `backend/app/routers/users.py`
- Card: [user-crud](../processes/backend/user-crud.md) (live), [role-management](../processes/backend/role-management.md) (ghost)
- Live hits: [user](../objects/backend/user.md), [team](../objects/backend/team.md)

### `backend/app/routers/teams.py`
- Card: [team-crud](../processes/backend/team-crud.md) (live)
- Live hits: [team](../objects/backend/team.md), [user](../objects/backend/user.md)

### `backend/app/routers/maraudes.py`
- Card: [maraude-crud](../processes/backend/maraude-crud.md) (live), [brief-cr-flow](../processes/backend/brief-cr-flow.md) (ghost)
- Live hits: [maraude](../objects/backend/maraude.md), [team](../objects/backend/team.md), [route](../objects/backend/route.md), [user](../objects/backend/user.md)

### `backend/app/routers/beneficiaries.py`
- Card: [beneficiary-crud](../processes/backend/beneficiary-crud.md) (live), [anonymization](../processes/backend/anonymization.md) (ghost)
- Live hits: [beneficiary](../objects/backend/beneficiary.md), [encounter](../objects/backend/encounter.md), [evaluation](../objects/backend/evaluation.md), [maraude-planned-beneficiary](../objects/backend/maraude-planned-beneficiary.md)

### Backend Core & Services (`backend/app/core/`, `backend/app/services/`)
- `backend/app/core/enums.py` → [user](../objects/backend/user.md), [team](../objects/backend/team.md), [beneficiary](../objects/backend/beneficiary.md), [role-management](../processes/backend/role-management.md) (ghost)
- `backend/app/core/security.py` → [auth-flow](../processes/backend/auth-flow.md), [user-crud](../processes/backend/user-crud.md), [team-crud](../processes/backend/team-crud.md), [maraude-crud](../processes/backend/maraude-crud.md), [beneficiary-crud](../processes/backend/beneficiary-crud.md)
- `backend/app/services/beneficiary.py` → [beneficiary-crud](../processes/backend/beneficiary-crud.md), [duplicate-detection](../processes/backend/duplicate-detection.md) (ghost)

---

## Frontend Core, Stores & Pages

### `frontend/src/app/core/services/auth.service.ts`
- Card: [auth-service](../objects/frontend/auth-service.md)
- Live hits: [login-flow](../processes/frontend/login-flow.md), [permission-service](../objects/frontend/permission-service.md)
- Ghost hits: [password-reset](../processes/frontend/password-reset.md)

### `frontend/src/app/core/services/permission.service.ts`
- Card: [permission-service](../objects/frontend/permission-service.md)
- Live hits: [login-flow](../processes/frontend/login-flow.md), [user-admin](../processes/frontend/user-admin.md), [team-admin](../processes/frontend/team-admin.md), [maraude-admin](../processes/frontend/maraude-admin.md), [beneficiary-management](../processes/frontend/beneficiary-management.md), [beneficiary-profile](../processes/frontend/beneficiary-profile.md)
- Ghost hits: [role-management](../processes/frontend/role-management.md), [team-page](../processes/frontend/team-page.md), [brief-cr-flow](../processes/frontend/brief-cr-flow.md), [social-evaluation](../processes/frontend/social-evaluation.md), [audit-trail](../processes/frontend/audit-trail.md), [reporting](../processes/frontend/reporting.md), [duplicate-detection](../processes/frontend/duplicate-detection.md)

### `frontend/src/app/features/beneficiaries/data/beneficiary.store.ts`
- Card: [beneficiary-store](../objects/frontend/beneficiary-store.md)
- Live hits: [beneficiary-management](../processes/frontend/beneficiary-management.md), [beneficiary-profile](../processes/frontend/beneficiary-profile.md)
- Ghost hits: [brief-cr-flow](../processes/frontend/brief-cr-flow.md), [social-evaluation](../processes/frontend/social-evaluation.md), [audit-trail](../processes/frontend/audit-trail.md), [duplicate-detection](../processes/frontend/duplicate-detection.md), [reporting](../processes/frontend/reporting.md)

### `frontend/src/app/features/admin/users/data/user.store.ts`
- Card: [user-store](../objects/frontend/user-store.md)
- Live hits: [user-admin](../processes/frontend/user-admin.md), [team-admin](../processes/frontend/team-admin.md)
- Ghost hits: [role-management](../processes/frontend/role-management.md)

### `frontend/src/app/features/admin/teams/data/team.store.ts`
- Card: [team-store](../objects/frontend/team-store.md)
- Live hits: [team-admin](../processes/frontend/team-admin.md), [maraude-admin](../processes/frontend/maraude-admin.md)
- Ghost hits: [team-page](../processes/frontend/team-page.md), [brief-cr-flow](../processes/frontend/brief-cr-flow.md), [reporting](../processes/frontend/reporting.md)

### `frontend/src/app/features/admin/maraudes/data/maraude.store.ts`
- Card: [maraude-store](../objects/frontend/maraude-store.md)
- Live hits: [maraude-admin](../processes/frontend/maraude-admin.md)
- Ghost hits: [brief-cr-flow](../processes/frontend/brief-cr-flow.md), [team-page](../processes/frontend/team-page.md), [audit-trail](../processes/frontend/audit-trail.md), [reporting](../processes/frontend/reporting.md)

### Frontend Routing & Pages (`live`)
- `frontend/src/app/app.routes.ts` → [login-flow](../processes/frontend/login-flow.md), [user-admin](../processes/frontend/user-admin.md), [team-admin](../processes/frontend/team-admin.md), [maraude-admin](../processes/frontend/maraude-admin.md), [beneficiary-management](../processes/frontend/beneficiary-management.md), [beneficiary-profile](../processes/frontend/beneficiary-profile.md) (plus ghost routes: [team-page](../processes/frontend/team-page.md), [reporting](../processes/frontend/reporting.md), [password-reset](../processes/frontend/password-reset.md))
- `frontend/src/app/features/auth/login/login.component.ts` → [login-flow](../processes/frontend/login-flow.md)
- `frontend/src/app/features/beneficiaries/pages/beneficiary-list/beneficiary-list.ts` → [beneficiary-management](../processes/frontend/beneficiary-management.md)
- `frontend/src/app/features/beneficiaries/pages/beneficiary-profile/beneficiary-profile.ts` → [beneficiary-profile](../processes/frontend/beneficiary-profile.md)
- `frontend/src/app/features/admin/users/pages/user-admin/user-admin.ts` → [user-admin](../processes/frontend/user-admin.md)
- `frontend/src/app/features/admin/teams/pages/team-admin/team-admin.ts` → [team-admin](../processes/frontend/team-admin.md)
- `frontend/src/app/features/admin/maraudes/pages/maraude-admin/maraude-admin.ts` → [maraude-admin](../processes/frontend/maraude-admin.md)

---

## External & Repo-Level Consumers

Changes in `backend/` or `frontend/` can also break these files outside feature modules:
- [UUID migration](../../backend/migrations/versions/a1b2c3d4e5f6_switch_all_ids_to_uuid.py) — converts all primary/foreign-key integer columns to PostgreSQL UUID values and restores integer IDs on downgrade
- Backend model and Pydantic ID changes — invalidate seeded numeric fixtures, JWT subjects, route parameters, frontend string UUID assumptions, and database join/FK constraints
- [seed.py](../../scripts/seed.py) — imports `app.core.security.get_password_hash`, `app.db.database.SessionLocal`, and `app.models.user.User` (currently stale: sets `is_admin=True`)
- [env.py](../../backend/migrations/env.py) — imports SQLAlchemy `Base` metadata for Alembic autogenerate on model changes
- [ci-backend.yml](../../.github/workflows/ci-backend.yml) — runs backend lint and tests on push/PR
- [ci-frontend.yml](../../.github/workflows/ci-frontend.yml) — runs frontend tests and build on push/PR

---

## Low-Impact Files
- UI Kit primitives (`frontend/libs/ui/*/`): [button](../objects/ui-kit/button.md), [card](../objects/ui-kit/card.md), [dialog](../objects/ui-kit/dialog.md), [dropdown](../objects/ui-kit/dropdown.md), [input](../objects/ui-kit/input.md), [sonner](../objects/ui-kit/sonner.md), [textarea](../objects/ui-kit/textarea.md) — pure UI factory, no domain logic.
- [route](../objects/backend/route.md), [item](../objects/backend/item.md), [evaluation-criterion](../objects/backend/evaluation-criterion.md) — minimal live process coupling.
