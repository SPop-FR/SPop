---
title: user-admin
description: Admin user list page (`/admin/users`) with search, role/license/status filters, and create/edit/delete dialogs.
status: verified
universe: live
---

## Summary
Admin user management page filtering and mutating users through `UserStore` under `Permission.READ_USERS`.

## Source
source: frontend/src/app/features/admin/users/pages/user-admin/user-admin.ts:42

## Why
Controls user accounts and `ADMIN`/`MANAGER`/`VOLUNTEER` role assignment.

## Hits:
- [user-store](../../objects/frontend/user-store.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [team-store](../../objects/frontend/team-store.md)
- [maraude-store](../../objects/frontend/maraude-store.md)
