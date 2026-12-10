---
title: beneficiary-crud
description: Beneficiary create, paginated list, detail, update, and conflict-checked physical delete.
status: verified
universe: live
---

## Summary
FastAPI `/beneficiaries` router managing UUID-keyed beneficiary demographics and blocking physical deletion (409) if encounters, evaluations, or planned maraudes exist.

## Source
source: backend/app/routers/beneficiaries.py:19

## Why
Manages base beneficiary records and protects referential history (`READ_BENEFICIARIES` / `MANAGE_BENEFICIARIES`).

## Hits:
- [beneficiary](../../objects/backend/beneficiary.md)
- [encounter](../../objects/backend/encounter.md)
- [evaluation](../../objects/backend/evaluation.md)
- [maraude-planned-beneficiary](../../objects/backend/maraude-planned-beneficiary.md)

## Does-not-hit:
- [team](../../objects/backend/team.md)
- [route](../../objects/backend/route.md)
- [maraude](../../objects/backend/maraude.md)
