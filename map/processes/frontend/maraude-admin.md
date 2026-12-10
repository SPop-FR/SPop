---
title: maraude-admin
description: Admin maraude page (`/admin/maraudes`) listing maraudes and creating sessions with team and participants.
status: verified
universe: live
---

## Summary
Admin maraude management page listing scheduled maraudes and creating sessions via `MaraudeStore` and `TeamStore`.

## Source
source: frontend/src/app/features/admin/maraudes/pages/maraude-admin/maraude-admin.ts:34

## Why
Schedules outreach sessions (`Permission.READ_MARAUDES` / `MANAGE_MARAUDES`).

## Hits:
- [maraude-store](../../objects/frontend/maraude-store.md)
- [team-store](../../objects/frontend/team-store.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [user-store](../../objects/frontend/user-store.md)
