---
title: role-management
description: "[GHOST] Spec role labels (Administrateur/Équipe permanente/Bénévole), referent badge, and team-scoped edits."
status: ghost
universe: ghost
---

## Summary
Planned UI updates aligning `UserAdminComponent` and `PermissionService` with spec roles (`Administrateur`/`Équipe permanente`/`Bénévole`), `Équipe permanente` user management, volunteer write gates, `référent` scope, and user anonymization.

## Source
source: frontend/src/app/features/admin/users/pages/user-admin/user-admin.ts:42 (currently uses ADMIN/MANAGER/VOLUNTEER; MANAGER cannot edit users and VOLUNTEER is read-only)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L233-L253) role, permission, and `référent` UI differences from live [permission.service.ts](../../../frontend/src/app/core/services/permission.service.ts#L12-L44).

## Hits:
- [user-store](../../objects/frontend/user-store.md)
- [permission-service](../../objects/frontend/permission-service.md)
- [team-store](../../objects/frontend/team-store.md)

## Does-not-hit:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [maraude-store](../../objects/frontend/maraude-store.md)
