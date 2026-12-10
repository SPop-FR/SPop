# Frontend — Agent Registry

Local routing for `frontend/`. See [AGENTS.md](../AGENTS.md) for the root entry point and [conventions.md](../map/_meta/conventions.md) for coding conventions, RBAC matrix, and CLI commands.

## Quick Routes

| Goal | Go To |
|---|---|
| Understand stores & services | [map/objects/frontend/_index.md](../map/objects/frontend/_index.md) |
| Understand pages & user journeys | [map/processes/frontend/_index.md](../map/processes/frontend/_index.md) |
| Browse UI Kit primitives | [map/objects/ui-kit/_index.md](../map/objects/ui-kit/_index.md) |
| Check change impact | [map/effects/CONTEXT.md](../map/effects/CONTEXT.md) |
| Coding rules & commands | [map/_meta/conventions.md](../map/_meta/conventions.md) |

## Layout

```
frontend/
├─ src/app/
│  ├─ core/         # AuthService, PermissionService, guards, auth-interceptor, layout shell
│  └─ features/
│     ├─ auth/              # Login
│     ├─ beneficiaries/     # List, Profile, Form, BeneficiaryStore, BeneficiaryService
│     └─ admin/             # users/, teams/, maraudes/ (pages, forms, stores, services)
├─ libs/ui/         # Spartan/Helm UI primitives (15 folders; 7 core primitives mapped)
└─ proxy.conf.json  # Dev proxy to backend
```

## Key Files

| File | Role |
|---|---|
| [auth.service.ts](src/app/core/services/auth.service.ts) | Token + user signals, `login()`, `logout()`, `initializeSession()` |
| [permission.service.ts](src/app/core/services/permission.service.ts) | `has(Permission)`, `getDefaultRoute()` RBAC gate |
| [permission.model.ts](src/app/core/models/permission.model.ts) | `Permission` enum (mirrors backend) |
| [app.routes.ts](src/app/app.routes.ts) | Lazy-loaded routes with `authGuard` / `permissionGuard` |

Update `map/` cards and rebuild indexes (`_tools/index.py`) when adding stores or pages.
