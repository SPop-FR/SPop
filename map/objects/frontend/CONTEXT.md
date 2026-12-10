# Frontend Objects — Context

Angular Signal stores and core services in `frontend/src/app/`. See [_index.md](_index.md) for the generated card list.

## Component Wiring (`live`)

```
AuthService ←→ PermissionService (user identity + RBAC gate)
BeneficiaryStore → /beneficiaries API
UserStore → /users API
TeamStore → /teams API
MaraudeStore → /maraudes API
```

## Identifier convention (`live`)

Domain API identifiers are represented as `string` in Angular models and route parameters; they are UUID text, not numeric IDs. Preserve the full string through mappers, stores, services, and route lookups.

## Navigation

- Generated list: [_index.md](_index.md)
- Related flows: [Frontend Processes](../../processes/frontend/_index.md)
- Change impact: [Effects Index](../../effects/CONTEXT.md)
