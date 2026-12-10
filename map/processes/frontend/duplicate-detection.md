---
title: duplicate-detection
description: "[GHOST] Creation-form duplicate warning banner (DOB + gender) and permanent-team merge wizard."
status: ghost
universe: ghost
---

## Summary
Planned UI warning when creating a beneficiary with matching DOB and gender, plus a permanent-team merge wizard; `beneficiary-form.ts` currently does not perform duplicate checks.

## Source
source: frontend/src/app/features/beneficiaries/components/beneficiary-form/beneficiary-form.ts:1 (duplicate warning and merge UI not yet implemented)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L180) duplicate detection & merge UI requirement.

## Hits:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [user-store](../../objects/frontend/user-store.md)
- [maraude-store](../../objects/frontend/maraude-store.md)
