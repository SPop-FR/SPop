---
title: PermissionService
description: RBAC gate mapping `UserRole` (`ADMIN`/`MANAGER`/`VOLUNTEER`) to `Permission` flags and default routes.
status: verified
universe: live
---

## Summary
Angular service checking `has(permission)` against `rolePermissions` and computing `getDefaultRoute()` for the authenticated UUID-string user identity.

## Source
source: frontend/src/app/core/services/permission.service.ts:9

## Why
Central frontend authorization layer used by route guards and admin/beneficiary pages. Currently implements `ADMIN`/`MANAGER`/`VOLUNTEER`; [Cahier_des_charges.md](../../../Cahier_des_charges.md#L235-L253) `Équipe permanente` and `référent` rules are ghost.

## Hits:
- [login-flow](../../processes/frontend/login-flow.md)
- [user-admin](../../processes/frontend/user-admin.md)
- [team-admin](../../processes/frontend/team-admin.md)
- [maraude-admin](../../processes/frontend/maraude-admin.md)
- [beneficiary-management](../../processes/frontend/beneficiary-management.md)
- [beneficiary-profile](../../processes/frontend/beneficiary-profile.md)
- [role-management](../../processes/frontend/role-management.md)
- [social-evaluation](../../processes/frontend/social-evaluation.md)
- [audit-trail](../../processes/frontend/audit-trail.md)

## Does-not-hit:
- [beneficiary-store](beneficiary-store.md)
- [maraude-store](maraude-store.md)
