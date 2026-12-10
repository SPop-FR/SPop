---
title: UserStore
description: Signal store managing admin user list, role/status/license filters, and user CRUD mutations.
status: verified
universe: live
---

## Summary
Signal-based Angular store holding UUID-string user and team identifiers, list state, filters, and CRUD actions via `UserService`.

## Source
source: frontend/src/app/features/admin/users/data/user.store.ts:9

## Why
State container for user administration and team member selection. Spec `référent` scoping and user anonymization ([Cahier_des_charges.md](../../../Cahier_des_charges.md#L238-L240)) are not yet wired.

## Hits:
- [user-admin](../../processes/frontend/user-admin.md)
- [team-admin](../../processes/frontend/team-admin.md)
- [role-management](../../processes/frontend/role-management.md)

## Does-not-hit:
- [beneficiary-store](beneficiary-store.md)
- [maraude-store](maraude-store.md)
