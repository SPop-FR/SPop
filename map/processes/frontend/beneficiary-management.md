---
title: beneficiary-management
description: Beneficiary list page (`/beneficiaries`) with search, filters, pagination, and create/edit dialog.
status: verified
universe: live
---

## Summary
Beneficiary list view driving search, filtering, pagination, creation/editing dialogs, and navigation to beneficiary profiles.

## Source
source: frontend/src/app/features/beneficiaries/pages/beneficiary-list/beneficiary-list.ts:58

## Why
Primary beneficiary management UI gated by `Permission.READ_BENEFICIARIES`.

## Hits:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [user-store](../../objects/frontend/user-store.md)
- [team-store](../../objects/frontend/team-store.md)
- [maraude-store](../../objects/frontend/maraude-store.md)
