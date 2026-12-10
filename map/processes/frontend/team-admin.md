---
title: team-admin
description: Admin team page (`/admin/teams`) sorted by operating day with team CRUD and member assignment.
status: verified
universe: live
---

## Summary
Admin team management page creating/updating/deleting teams and assigning/removing members via `TeamStore` and `UserStore`.

## Source
source: frontend/src/app/features/admin/teams/pages/team-admin/team-admin.ts:51

## Why
Organizes outreach teams by day (`TeamDay`) and manages team membership.

## Hits:
- [team-store](../../objects/frontend/team-store.md)
- [user-store](../../objects/frontend/user-store.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [maraude-store](../../objects/frontend/maraude-store.md)
