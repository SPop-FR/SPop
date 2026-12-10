---
title: brief-cr-flow
description: "[GHOST] Brief/Compte-rendu backend APIs, planned beneficiary pins, inline encounters, and PDF export."
status: ghost
universe: ghost
---

## Summary
Planned backend flow serving future Briefs (ordered stops, pins, general/post-maraude notes) and past CRs (summary stats, alerts, PDF export); `maraudes.py` currently only supports create and list.

## Source
source: backend/app/routers/maraudes.py:15 (create/list only; Brief/CR endpoints and PDF export not yet implemented)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L49-L90) Brief/CR requirements without falsely claiming live endpoints.

## Hits:
- [maraude](../../objects/backend/maraude.md)
- [beneficiary](../../objects/backend/beneficiary.md)
- [encounter](../../objects/backend/encounter.md)
- [route](../../objects/backend/route.md)
- [maraude-planned-beneficiary](../../objects/backend/maraude-planned-beneficiary.md)
- [item](../../objects/backend/item.md)
- [encounter-item](../../objects/backend/encounter-item.md)

## Does-not-hit:
- [evaluation-criterion](../../objects/backend/evaluation-criterion.md)
