---
title: audit-trail
description: "[GHOST] Field-level RGPD audit history and CR modification feed across core entities."
status: ghost
universe: ghost
---

## Summary
Planned audit logging flow for creations, updates, and deletions; models currently only store `created_by`/`updated_by` and timestamps without a field-diff audit log table.

## Source
source: backend/app/models/beneficiary.py:73 (timestamps/user IDs only; audit log table/service not yet implemented)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L85) (`"Paul a modifié la fiche Audrey le 12/09 à 22h14"`) and [RGPD audit requirements](../../../Cahier_des_charges.md#L269).

## Hits:
- [beneficiary](../../objects/backend/beneficiary.md)
- [encounter](../../objects/backend/encounter.md)
- [evaluation](../../objects/backend/evaluation.md)
- [maraude](../../objects/backend/maraude.md)
- [user](../../objects/backend/user.md)
- [team](../../objects/backend/team.md)

## Does-not-hit:
- [item](../../objects/backend/item.md)
- [route](../../objects/backend/route.md)
