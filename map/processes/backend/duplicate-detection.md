---
title: duplicate-detection
description: "[GHOST] DOB+gender duplicate beneficiary warning and fiche merge API."
status: ghost
universe: ghost
---

## Summary
Planned duplicate check on beneficiary creation and fiche-merge endpoint for permanent staff; `Beneficiary` currently has `age_range` (no `date_of_birth`) and no duplicate/merge logic.

## Source
source: backend/app/services/beneficiary.py:37 (create only; DOB field, duplicate check, and merge not yet implemented)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L180) duplicate warning and merge requirement.

## Hits:
- [beneficiary](../../objects/backend/beneficiary.md)
- [encounter](../../objects/backend/encounter.md)
- [evaluation](../../objects/backend/evaluation.md)
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)

## Does-not-hit:
- [maraude](../../objects/backend/maraude.md)
- [team](../../objects/backend/team.md)
